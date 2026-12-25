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
      icon: "◷",
      className:
        "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/50 dark:bg-[#302719] dark:text-amber-300",
    },
    approved: {
      label: "Application Approved",
      description:
        "Congratulations! Your volunteer application has been approved.",
      icon: "✓",
      className:
        "border-green-200 bg-green-50 text-green-800 dark:border-green-800/50 dark:bg-[#1D3025] dark:text-green-300",
    },
    rejected: {
      label: "Application Rejected",
      description:
        "Your previous application was not approved. You can submit a new application.",
      icon: "✕",
      className:
        "border-red-200 bg-red-50 text-red-800 dark:border-red-800/50 dark:bg-[#351F24] dark:text-red-300",
    },
  };

  const currentStatus = application
    ? statusDetails[application.status]
    : null;

  const features = [
    {
      icon: "♥",
      title: "Support Donors",
      description:
        "Help connect blood donors with people who need blood.",
    },
    {
      icon: "✓",
      title: "Manage Requests",
      description:
        "Support the community by helping manage donation requests.",
    },
    {
      icon: "✦",
      title: "Make an Impact",
      description:
        "Become part of a community dedicated to saving lives.",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-background">
        <span className="animate-spin text-4xl text-[#C8102E]">◌</span>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-7 text-foreground transition-colors duration-300 sm:px-6 sm:py-9 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_12px_40px_rgba(0,0,0,0.06)] dark:shadow-none">

          {/* Hero Banner */}
          <section className="relative isolate overflow-hidden bg-gradient-to-r from-[#650D20] via-[#A50D25] to-[#E63946] px-6 py-8 text-white dark:from-[#181818] dark:via-[#241B1E] dark:to-[#65182B] sm:px-10 sm:py-9">
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/[0.07]" />
            <div className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full border-[35px] border-white/[0.06]" />

            <div className="relative z-10 max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-[0.14em] text-white backdrop-blur-sm">
                <span className="text-base">♥</span>
                LIFEDROP COMMUNITY
              </div>

              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-white sm:text-sm">
                Make Every Contribution Count
              </p>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px]">
                Become a Volunteer
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-white sm:text-base">
                Be a part of the LifeDrop community. Help people in need,
                support blood donation activities, and make a difference in
                someone&apos;s life.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <span className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm">
                  ♥ Help Save Lives
                </span>

                <span className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm">
                  ✦ Join Our Community
                </span>
              </div>
            </div>

            <div className="pointer-events-none absolute bottom-8 right-12 hidden h-28 w-28 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-6xl text-white/20 backdrop-blur-sm lg:flex">
              ♥
            </div>
          </section>

          <div className="space-y-8 bg-surface p-5 sm:p-8 lg:p-10">

            {/* Features */}
            <section>
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  Why Volunteer?
                </p>

                <h2 className="mt-2 text-xl font-extrabold text-text-primary sm:text-2xl">
                  Be Someone&apos;s Reason to Smile
                </h2>

                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  Your time and support can make a meaningful difference.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {features.map((feature) => (
                  <article
                    key={feature.title}
                    className="group rounded-2xl border border-border bg-surface-secondary p-5 transition-all duration-300 hover:-translate-y-1 hover:border-red-300 hover:shadow-lg hover:shadow-red-100/30 dark:hover:border-red-900/70 dark:hover:shadow-none"
                  >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-2xl font-bold text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                      {feature.icon}
                    </div>

                    <h3 className="text-base font-extrabold text-text-primary">
                      {feature.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-text-secondary">
                      {feature.description}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Application Status */}
            {application && currentStatus && (
              <section
                className={`rounded-2xl border p-5 sm:p-6 ${currentStatus.className}`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-black/5 text-2xl font-bold dark:bg-white/10">
                    {currentStatus.icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-lg font-extrabold sm:text-xl">
                        {currentStatus.label}
                      </h2>

                      <span className="rounded-full border border-current/20 px-3 py-1 text-xs font-bold">
                        {application.status.toUpperCase()}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-7 opacity-90">
                      {currentStatus.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-current/15 pt-4 text-xs font-semibold">
                      <p>
                        Submitted:{" "}
                        {new Date(application.createdAt).toLocaleDateString(
                          "en-GB"
                        )}
                      </p>

                      {application.reviewedAt && (
                        <p>
                          Reviewed:{" "}
                          {new Date(application.reviewedAt).toLocaleDateString(
                            "en-GB"
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Approved Application */}
            {application?.status === "approved" ? (
              <section className="rounded-2xl border border-green-200 bg-green-50 p-6 dark:border-green-900/60 dark:bg-[#1D3025] sm:p-7">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-2xl font-bold text-green-700 dark:bg-[#254833] dark:text-green-300">
                    ✓
                  </div>

                  <div>
                    <h2 className="text-lg font-extrabold text-green-900 dark:text-green-300 sm:text-xl">
                      Welcome to the Volunteer Community!
                    </h2>

                    <p className="mt-2 text-sm leading-7 text-green-800 dark:text-green-400">
                      Your role has been approved. Please refresh your session
                      or sign in again if your dashboard still shows the Donor
                      role.
                    </p>
                  </div>
                </div>
              </section>
            ) : application?.status === "pending" ? (
              <section className="rounded-2xl border border-border bg-surface-secondary p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="text-xl text-amber-500">◷</span>

                  <div>
                    <h2 className="font-bold text-text-primary">
                      Application Under Review
                    </h2>

                    <p className="mt-2 text-sm leading-7 text-text-secondary">
                      Your application is waiting for admin review. You cannot
                      submit another application while this one is pending.
                    </p>
                  </div>
                </div>
              </section>
            ) : (
              /* Application Form */
              <section>
                <div className="mb-6">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                    Join LifeDrop
                  </p>

                  <h2 className="mt-2 text-xl font-extrabold text-text-primary sm:text-2xl">
                    {application?.status === "rejected"
                      ? "Submit a New Application"
                      : "Apply to Become a Volunteer"}
                  </h2>

                  <p className="mt-2 max-w-2xl text-sm leading-7 text-text-secondary">
                    Tell us why you want to become a LifeDrop volunteer. Your
                    application will be reviewed by an administrator.
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="rounded-2xl border border-border bg-surface-secondary p-4 sm:p-6">
                    <label
                      htmlFor="message"
                      className="mb-3 block text-sm font-bold text-text-primary"
                    >
                      Why do you want to become a volunteer?
                      <span className="ml-2 font-medium text-text-muted">
                        (Optional)
                      </span>
                    </label>

                    <textarea
                      id="message"
                      rows={5}
                      maxLength={500}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Write a short message about your interest in volunteering..."
                      className="w-full resize-none rounded-xl border border-input-border bg-input-background px-4 py-4 text-sm leading-7 text-text-primary outline-none transition-all placeholder:text-text-muted focus:border-primary focus:ring-4 focus:ring-red-100 dark:focus:ring-red-950/40"
                    />

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="text-xs text-text-muted">
                        Maximum 500 characters
                      </p>

                      <p
                        className={`text-xs font-semibold ${
                          message.length >= 500
                            ? "text-red-600 dark:text-red-400"
                            : "text-text-muted"
                        }`}
                      >
                        {message.length}/500
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3 text-sm font-bold text-white shadow-lg shadow-red-200/40 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 dark:shadow-none sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <span className="animate-spin text-lg">◌</span>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <span className="text-base">➤</span>
                        Submit Application
                      </>
                    )}
                  </button>
                </form>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}