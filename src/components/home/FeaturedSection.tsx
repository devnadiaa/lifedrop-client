"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import DonationRequestCard, {
  type DonationRequest,
} from "@/components/donations/DonationRequestCard";
import DonationRequestDetails from "@/components/donations/DonationRequestDetails";
import DonateModal from "@/components/donations/DonateModal";

type DonationRequestsResponse = {
  success: boolean;
  total: number;
  donationRequests: DonationRequest[];
};

type DonateResponse = {
  success: boolean;
  message: string;
};

export default function FeaturedSection() {
  const { data: session } = authClient.useSession();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRequest, setSelectedRequest] =
    useState<DonationRequest | null>(null);
  const [donateRequest, setDonateRequest] =
    useState<DonationRequest | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentUserId = session?.user?.id;
  const donorName = session?.user?.name || "";
  const donorEmail = session?.user?.email || "";

  const isRequestOwner = Boolean(
    currentUserId &&
      selectedRequest?.requesterId === currentUserId
  );

  const loadRequests = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const result = await apiRequest<DonationRequestsResponse>(
        "/api/donation-requests/public"
      );

      setRequests((result.donationRequests || []).slice(0, 3));
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load donation requests."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleDonate = (request: DonationRequest) => {
    if (
      currentUserId &&
      request.requesterId === currentUserId
    ) {
      toast.error("You cannot donate to your own request.");
      return;
    }

    setSelectedRequest(null);
    setDonateRequest(request);
  };

  const handleConfirmDonation = async () => {
    if (!donateRequest) {
      return;
    }

    if (
      currentUserId &&
      donateRequest.requesterId === currentUserId
    ) {
      toast.error("You cannot donate to your own request.");
      setDonateRequest(null);
      return;
    }

    try {
      setIsSubmitting(true);

      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        toast.error("Your session has expired. Please log in again.");
        return;
      }

      const result = await apiRequest<DonateResponse>(
        `/api/donation-requests/${donateRequest._id}/donate`,
        {
          method: "POST",
          token: data.token,
        }
      );

      toast.success(
        result.message ||
          "You have successfully accepted this donation request."
      );

      setDonateRequest(null);
      await loadRequests();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to accept this donation request."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-[#F8F8FA] px-5 py-20 transition-colors duration-300 dark:bg-[#181818] sm:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#C8102E]">
              Help Someone Today
            </span>

            <h2 className="mt-3 text-3xl font-black text-[#252525] dark:text-white sm:text-4xl">
              Featured Blood Donation Requests
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-500 dark:text-gray-400 sm:text-base">
              People are waiting for your help. Explore the latest
              blood donation requests and become someone&apos;s
              lifesaver.
            </p>
          </div>

          <Link
            href="/donation-requests"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-[#C8102E] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-100 transition hover:-translate-y-0.5 hover:bg-[#A50D25]"
          >
            View All Requests
            <span>→</span>
          </Link>
        </div>

        <div className="mt-10">
          {isLoading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6 dark:border-gray-700 dark:bg-[#252525]"
                >
                  <div className="flex justify-between">
                    <div className="h-16 w-16 rounded-2xl bg-gray-200 dark:bg-gray-700" />
                    <div className="h-6 w-20 rounded-full bg-gray-200 dark:bg-gray-700" />
                  </div>

                  <div className="mt-6 h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="mt-3 h-6 w-48 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="mt-3 h-4 w-full rounded bg-gray-100 dark:bg-gray-700" />

                  <div className="mt-7 space-y-4">
                    <div className="h-10 rounded bg-gray-100 dark:bg-gray-700" />
                    <div className="h-10 rounded bg-gray-100 dark:bg-gray-700" />
                  </div>

                  <div className="mt-6 h-12 rounded-xl bg-gray-200 dark:bg-gray-700" />
                </div>
              ))}
            </div>
          )}

          {!isLoading && error && (
            <div className="rounded-3xl border border-red-100 bg-white px-6 py-12 text-center dark:border-red-900 dark:bg-[#252525]">
              <div className="text-3xl">⚠️</div>

              <h3 className="mt-4 text-xl font-extrabold text-[#252525] dark:text-white">
                Unable to Load Requests
              </h3>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                {error}
              </p>

              <button
                type="button"
                onClick={loadRequests}
                className="mt-5 rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A50D25]"
              >
                Try Again
              </button>
            </div>
          )}

          {!isLoading && !error && requests.length === 0 && (
            <div className="rounded-3xl border border-gray-100 bg-white px-6 py-14 text-center dark:border-gray-700 dark:bg-[#252525]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF1F3] text-3xl">
                🩸
              </div>

              <h3 className="mt-5 text-xl font-extrabold text-[#252525] dark:text-white">
                No Active Requests Right Now
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-gray-500 dark:text-gray-400">
                There are currently no pending blood donation requests.
                Please check back later.
              </p>

              <Link
                href="/donation-requests"
                className="mt-6 inline-flex rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A50D25]"
              >
                Explore Donation Requests →
              </Link>
            </div>
          )}

          {!isLoading && !error && requests.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {requests.map((request) => (
                <DonationRequestCard
                  key={request._id}
                  request={request}
                  onViewDetails={setSelectedRequest}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Every donation brings hope to someone in need.
          </p>
        </div>
      </div>

      {selectedRequest && (
        <DonationRequestDetails
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onDonate={handleDonate}
          isLoggedIn={Boolean(session?.user)}
          isRequestOwner={isRequestOwner}
        />
      )}

      {donateRequest && (
        <DonateModal
          request={donateRequest}
          donorName={donorName}
          donorEmail={donorEmail}
          onClose={() => setDonateRequest(null)}
          onConfirm={handleConfirmDonation}
          isSubmitting={isSubmitting}
        />
      )}
    </section>
  );
}