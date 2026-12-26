"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { DonationRequest } from "@/components/donations/DonationRequestCard";
import DonateModal from "@/components/donations/DonateModal";

type DonationRequestResponse = {
  success: boolean;
  donationRequest?: DonationRequest;
  data?: DonationRequest;
};

type DonateResponse = {
  success: boolean;
  message: string;
};

function DonationRequestDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { theme, mounted } = useTheme();

  const isDark = mounted && theme === "dark";

  const { data: session, isPending: sessionPending } =
    authClient.useSession();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDonateModal, setShowDonateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const user = session?.user;
  const currentUserId = user?.id;

  const userRole = String(
    (user as typeof user & { role?: string } | undefined)?.role || ""
  ).toLowerCase();

  const isRequestOwner = Boolean(
    currentUserId && request?.requesterId === currentUserId
  );

  const isDonor = userRole === "donor";

  const loadRequest = useCallback(async () => {
    if (!session?.user || !params.id) {
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const result = await apiRequest<DonationRequestResponse>(
        `/api/donation-requests/${params.id}`,
        {
          method: "GET",
          token: data.token,
        }
      );

      const donationRequest = result.donationRequest || result.data;

      if (!donationRequest) {
        throw new Error("Donation request not found.");
      }

      setRequest(donationRequest);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to load donation request.";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [params.id, session?.user]);

  useEffect(() => {
    if (sessionPending) {
      return;
    }

    if (!session?.user) {
      router.replace(
        `/login?redirect=${encodeURIComponent(`/donation-requests/${params.id}`)}`
      );
      return;
    }

    loadRequest();
  }, [sessionPending, session, router, params.id, loadRequest]);

  const handleConfirmDonation = async () => {
    if (!request) {
      return;
    }

    if (isRequestOwner) {
      toast.error("You cannot donate to your own donation request.");
      setShowDonateModal(false);
      return;
    }

    try {
      setIsSubmitting(true);

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        toast.error("Your session has expired. Please log in again.");
        return;
      }

      const result = await apiRequest<DonateResponse>(
        `/api/donation-requests/${request._id}/donate`,
        {
          method: "POST",
          token: data.token,
        }
      );

      setRequest((previousRequest) =>
        previousRequest
          ? {
              ...previousRequest,
              status: "inprogress",
            }
          : previousRequest
      );

      setShowDonateModal(false);

      toast.success(
        result.message ||
          "You have successfully accepted this donation request."
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to accept this donation request.";

      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formattedDate = request
    ? new Date(`${request.donationDate}T00:00:00`).toLocaleDateString(
        "en-BD",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      )
    : "";

  const formattedTime = request?.donationTime
    ? new Date(`2000-01-01T${request.donationTime}`).toLocaleTimeString(
        "en-US",
        {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }
      )
    : "";

  if (sessionPending || isLoading) {
    return (
      <main
        className={`flex min-h-screen items-center justify-center px-4 ${
          isDark ? "bg-[#111111]" : "bg-[#F8F8FA]"
        }`}
      >
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#C8102E]/20 border-t-[#C8102E]" />
          <p
            className={`mt-4 text-sm font-semibold ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}
          >
            Loading donation request...
          </p>
        </div>
      </main>
    );
  }

  if (!session?.user) {
    return null;
  }

  if (error || !request) {
    return (
      <main
        className={`flex min-h-screen items-center justify-center px-4 ${
          isDark ? "bg-[#111111]" : "bg-[#F8F8FA]"
        }`}
      >
        <div
          className={`w-full max-w-lg rounded-3xl border p-8 text-center shadow-sm ${
            isDark
              ? "border-white/10 bg-[#202124]"
              : "border-gray-100 bg-white"
          }`}
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl">
            ⚠️
          </div>

          <h1
            className={`mt-5 text-2xl font-black ${
              isDark ? "text-gray-100" : "text-[#252525]"
            }`}
          >
            Unable to Load Request
          </h1>

          <p
            className={`mt-3 text-sm leading-6 ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}
          >
            {error || "This donation request could not be found."}
          </p>

          <Link
            href="/donation-requests"
            className="mt-6 inline-flex rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A50D25]"
          >
            Back to Donation Requests
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      className={`min-h-screen px-4 py-10 sm:px-6 lg:px-8 ${
        isDark ? "bg-[#111111]" : "bg-[#F8F8FA]"
      }`}
    >
      <div className="mx-auto max-w-4xl">
        <Link
          href="/donation-requests"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#C8102E] transition hover:text-[#A50D25]"
        >
          ← Back to Donation Requests
        </Link>

        <div
          className={`mt-6 overflow-hidden rounded-3xl shadow-sm ${
            isDark ? "bg-[#202124]" : "bg-white"
          }`}
        >
          <div
            className={`relative overflow-hidden px-6 py-9 text-white sm:px-10 ${
              isDark
                ? "bg-gradient-to-r from-[#29191D] via-[#1D1D1D] to-[#35151D]"
                : "bg-gradient-to-r from-[#A50D25] via-[#C8102E] to-[#E63946]"
            }`}
          >
            <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-8 -top-16 h-64 w-64 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute bottom-[-110px] right-[35%] h-64 w-64 rounded-full bg-white/5 blur-2xl" />

            <div className="relative z-10 grid items-center gap-8 md:grid-cols-[1fr_260px]">
              <div>
                <span className="inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest backdrop-blur-sm">
                  Donation Request Details
                </span>

                <h1 className="mt-4 text-3xl font-black sm:text-4xl">
                  {request.recipientName}
                </h1>

                <p className="mt-2 max-w-md text-sm leading-6 text-white/85">
                  Help someone in need by donating blood. Your one donation
                  could make a life-changing difference.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span className="rounded-xl bg-white px-5 py-3 text-xl font-black text-[#C8102E] shadow-lg">
                    {request.recipientBloodGroup}
                  </span>

                  <span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-bold capitalize backdrop-blur-sm">
                    {request.status}
                  </span>
                </div>
              </div>

              <div className="relative mx-auto flex h-56 w-56 items-center justify-center md:h-60 md:w-60">
                <div className="absolute inset-0 rounded-full border border-white/20" />
                <div className="absolute inset-5 rounded-full border border-white/20" />
                <div className="absolute inset-10 rounded-full bg-white/10 backdrop-blur-sm" />

                <div className="relative z-10 flex h-36 w-36 items-center justify-center rounded-full border border-white/30 bg-white/15 shadow-2xl backdrop-blur-md">
                  <svg
                    viewBox="0 0 100 120"
                    className="h-24 w-24 drop-shadow-xl"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-label="Blood drop illustration"
                  >
                    <path
                      d="M50 5C50 5 13 51 13 77C13 97.4 29.6 114 50 114C70.4 114 87 97.4 87 77C87 51 50 5 50 5Z"
                      fill="white"
                    />
                    <path
                      d="M34 78C34 87 41 94 50 94"
                      stroke="#E63946"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M36 62C39 54 45 45 50 39"
                      stroke="#FCA5A5"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="absolute -right-1 top-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white text-sm font-black text-[#C8102E] shadow-xl">
                  {request.recipientBloodGroup}
                </div>

                <div className="absolute -bottom-1 left-0 rounded-xl border border-white/20 bg-white/15 px-4 py-3 shadow-lg backdrop-blur-md">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                    Every Drop
                  </p>
                  <p className="text-sm font-black text-white">
                    Saves Lives
                  </p>
                </div>

                <div className="absolute left-2 top-8 h-3 w-3 rounded-full bg-white/70" />
                <div className="absolute bottom-9 right-4 h-2 w-2 rounded-full bg-white/70" />
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-10">
            <h2
              className={`text-xl font-extrabold ${
                isDark ? "text-gray-100" : "text-[#252525]"
              }`}
            >
              Request Information
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {[
                {
                  label: "Recipient Name",
                  value: request.recipientName,
                },
                {
                  label: "Blood Group",
                  value: request.recipientBloodGroup,
                  blood: true,
                },
                {
                  label: "District",
                  value: request.recipientDistrict,
                },
                {
                  label: "Upazila",
                  value: request.recipientUpazila,
                },
                {
                  label: "Hospital Name",
                  value: request.hospitalName,
                  wide: true,
                },
                {
                  label: "Full Address",
                  value: request.fullAddress,
                  wide: true,
                },
                {
                  label: "Donation Date",
                  value: formattedDate,
                },
                {
                  label: "Required Time",
                  value: formattedTime,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-2xl p-5 ${
                    isDark ? "bg-[#292A2D]" : "bg-gray-50"
                  } ${item.wide ? "sm:col-span-2" : ""}`}
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                    {item.label}
                  </p>
                  <p
                    className={`mt-2 text-base font-bold ${
                      item.blood
                        ? "text-[#C8102E]"
                        : isDark
                          ? "text-gray-100"
                          : "text-[#252525]"
                    }`}
                  >
                    {item.value}
                  </p>
                </div>
              ))}

              {request.requestMessage && (
                <div
                  className={`rounded-2xl p-5 sm:col-span-2 ${
                    isDark ? "bg-[#292A2D]" : "bg-gray-50"
                  }`}
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                    Additional Message
                  </p>
                  <p
                    className={`mt-2 whitespace-pre-wrap text-sm leading-7 ${
                      isDark ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    {request.requestMessage}
                  </p>
                </div>
              )}
            </div>

            {request.status === "pending" && isDonor && (
              <div
                className={`mt-8 rounded-2xl border p-6 ${
                  isDark
                    ? "border-red-900/40 bg-[#29191D]"
                    : "border-[#FCE0E5] bg-[#FFF1F3]"
                }`}
              >
                {isRequestOwner ? (
                  <p className="text-sm font-semibold leading-6 text-[#E63946]">
                    You cannot donate to your own donation request.
                  </p>
                ) : (
                  <>
                    <h3
                      className={`text-lg font-extrabold ${
                        isDark ? "text-gray-100" : "text-[#252525]"
                      }`}
                    >
                      Ready to Save a Life?
                    </h3>

                    <p
                      className={`mt-2 text-sm leading-6 ${
                        isDark ? "text-gray-300" : "text-gray-600"
                      }`}
                    >
                      Confirm your availability and accept this blood donation
                      request.
                    </p>

                    <button
                      type="button"
                      onClick={() => setShowDonateModal(true)}
                      className="mt-5 w-full rounded-xl bg-[#C8102E] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-red-100 transition hover:bg-[#A50D25] sm:w-auto"
                    >
                      Donate Now
                    </button>
                  </>
                )}
              </div>
            )}

            {request.status !== "pending" && (
              <div
                className={`mt-8 rounded-2xl p-5 ${
                  isDark ? "bg-[#292A2D]" : "bg-gray-50"
                }`}
              >
                <p
                  className={`text-sm font-semibold ${
                    isDark ? "text-gray-300" : "text-gray-600"
                  }`}
                >
                  This donation request is no longer available for donation.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showDonateModal && (
        <DonateModal
          request={request}
          donorName={user?.name || ""}
          donorEmail={user?.email || ""}
          onClose={() => setShowDonateModal(false)}
          onConfirm={handleConfirmDonation}
          isSubmitting={isSubmitting}
        />
      )}
    </main>
  );
}

export default function DonationRequestDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F8F8FA] dark:bg-[#111111]">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#C8102E]/20 border-t-[#C8102E]" />
        </main>
      }
    >
      <DonationRequestDetailsContent />
    </Suspense>
  );
}