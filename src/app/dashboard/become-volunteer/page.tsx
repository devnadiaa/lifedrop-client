"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";

const backendURL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

type Application = {
  _id: string;
  message: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedAt?: string;
};

export default function BecomeVolunteerPage() {
  const router = useRouter();

  const [application, setApplication] = useState<Application | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const getToken = async () => {
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error("Your session has expired. Please log in again.");
    }

    return token;
  };

  const loadApplication = useCallback(async () => {
    try {
      setLoading(true);

      const session = await authClient.getSession();

      if (!session.data?.user) {
        router.replace("/login");
        return;
      }

      const token = await getToken();

      const response = await fetch(
        `${backendURL}/api/volunteer-applications/my-application`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load application.");
      }

      setApplication(result.application || null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load your application."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadApplication();
  }, [loadApplication]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (message.trim().length > 500) {
      toast.error("Your message cannot exceed 500 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const token = await getToken();

      const response = await fetch(
        `${backendURL}/api/volunteer-applications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          body: JSON.stringify({
            message: message.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to submit application.");
      }

      toast.success("Your volunteer application was submitted successfully!");
      setMessage("");

      await loadApplication();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const statusDetails = {
    pending: {
      label: "Pending Review",
      description:
        "Your application has been submitted. Please wait while the admin reviews it.",
      className:
        "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
    },
    approved: {
      label: "Application Approved",
      description:
        "Congratulations! Your volunteer application has been approved.",
      className:
        "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300",
    },
    rejected: {
      label: "Application Rejected",
      description:
        "Your previous application was not approved. You can submit a new application.",
      className:
        "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300",
    },
  };

  const currentStatus = application
    ? statusDetails[application.status]
    : null;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 transition-colors duration-300 dark:bg-[#181818]">
        <span className="animate-spin text-4xl text-[#C8102E]">◌</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 transition-colors duration-300 dark:bg-[#181818] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm transition-colors duration-300 dark:bg-[#252525]">
          <div className="bg-gradient-to-r from-[#C8102E] to-[#9F0D25] px-6 py-10 text-white sm:px-10">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
              <span className="text-3xl">♥</span>
            </div>

            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Become a Volunteer
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-red-50 sm:text-base">
              Be a part of the LifeDrop community. Help people in need,
              support blood donation activities, and make a difference in
              someone's life.
            </p>
          </div>

          <div className="space-y-8 p-6 sm:p-10">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-pink-100 bg-pink-50 p-5 transition-colors duration-300 dark:border-red-900/50 dark:bg-[#301e23]">
                <span className="mb-3 block text-2xl text-[#C8102E]">♥</span>
                <h3 className="font-bold text-gray-900 dark:text-white">
                  Support Donors
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  Help connect blood donors with people who need blood.
                </p>
              </div>

              <div className="rounded-2xl border border-pink-100 bg-pink-50 p-5 transition-colors duration-300 dark:border-red-900/50 dark:bg-[#301e23]">
                <span className="mb-3 block text-2xl text-[#C8102E]">✓</span>
                <h3 className="font-bold text-gray-900 dark:text-white">
                  Manage Requests
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  Support the community by helping manage donation requests.
                </p>
              </div>

              <div className="rounded-2xl border border-pink-100 bg-pink-50 p-5 transition-colors duration-300 dark:border-red-900/50 dark:bg-[#301e23]">
                <span className="mb-3 block text-2xl text-[#C8102E]">ⓘ</span>
                <h3 className="font-bold text-gray-900 dark:text-white">
                  Make an Impact
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  Become part of a community dedicated to saving lives.
                </p>
              </div>
            </div>

            {application && currentStatus && (
              <div
                className={`rounded-2xl border p-6 ${currentStatus.className}`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-1 shrink-0 text-2xl">
                    {application.status === "pending"
                      ? "◷"
                      : application.status === "approved"
                        ? "✓"
                        : "✕"}
                  </span>

                  <div>
                    <h2 className="text-lg font-extrabold">
                      {currentStatus.label}
                    </h2>

                    <p className="mt-2 text-sm leading-6">
                      {currentStatus.description}
                    </p>

                    <p className="mt-3 text-xs font-medium">
                      Submitted:{" "}
                      {new Date(application.createdAt).toLocaleDateString(
                        "en-GB"
                      )}
                    </p>

                    {application.reviewedAt && (
                      <p className="mt-1 text-xs font-medium">
                        Reviewed:{" "}
                        {new Date(application.reviewedAt).toLocaleDateString(
                          "en-GB"
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {application?.status === "approved" ? (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-6 transition-colors duration-300 dark:border-green-900 dark:bg-green-950/30">
                <h2 className="text-lg font-bold text-green-800 dark:text-green-300">
                  Welcome to the Volunteer Community!
                </h2>
                <p className="mt-2 text-sm leading-6 text-green-700 dark:text-green-400">
                  Your role has been approved. Please refresh your session or
                  sign in again if your dashboard still shows the Donor role.
                </p>
              </div>
            ) : application?.status === "pending" ? (
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 transition-colors duration-300 dark:border-gray-700 dark:bg-[#202020]">
                <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">
                  Your application is waiting for admin review. You cannot
                  submit another application while this one is pending.
                </p>
              </div>
            ) : (
              <div>
                <div className="mb-5">
                  <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">
                    {application?.status === "rejected"
                      ? "Submit a New Application"
                      : "Apply to Become a Volunteer"}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                    Tell us why you want to become a LifeDrop volunteer.
                    Your application will be reviewed by an administrator.
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <label
                    htmlFor="message"
                    className="mb-2 block text-sm font-bold text-gray-800 dark:text-gray-200"
                  >
                    Why do you want to become a volunteer? (Optional)
                  </label>

                  <textarea
                    id="message"
                    rows={5}
                    maxLength={500}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Write a short message about your interest in volunteering..."
                    className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#C8102E] focus:bg-white focus:ring-2 focus:ring-red-100 dark:border-gray-700 dark:bg-[#1d1d1d] dark:text-white dark:placeholder:text-gray-500 dark:focus:bg-[#202020] dark:focus:ring-red-900"
                  />

                  <p className="mt-2 text-right text-xs text-gray-400 dark:text-gray-500">
                    {message.length}/500 characters
                  </p>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white shadow-md shadow-red-100 transition hover:bg-[#A80D26] disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-none sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <span className="animate-spin text-lg">◌</span>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <span>➤</span>
                        Submit Application
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}