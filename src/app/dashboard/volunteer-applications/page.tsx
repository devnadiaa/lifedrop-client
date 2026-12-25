"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type VolunteerApplication = {
  _id: string;
  userId: string;
  name: string;
  email: string;
  image?: string | null;
  message?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedAt?: string;
};

type ApplicationsResponse = {
  success: boolean;
  total: number;
  applications: VolunteerApplication[];
};

type ReviewResponse = {
  success: boolean;
  message: string;
};

function formatDate(date?: string) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function ApplicantAvatar({
  name,
  image,
}: {
  name: string;
  image?: string | null;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  if (image && !imageFailed) {
    return (
      <img
        src={image}
        alt={`${name}'s profile`}
        onError={() => setImageFailed(true)}
        className="h-14 w-14 shrink-0 rounded-full border border-gray-200 object-cover dark:border-[#444]"
      />
    );
  }

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-red-50 text-xl font-bold text-[#C8102E] dark:bg-[#3a2027] dark:text-red-400">
      {name?.charAt(0)?.toUpperCase() || "V"}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending:
      "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    approved:
      "bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300",
    rejected:
      "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  };

  return (
    <span
      className={`inline-flex rounded-full px-4 py-1.5 text-xs font-bold capitalize ${
        styles[status] ||
        "bg-gray-100 text-gray-600 dark:bg-[#333] dark:text-gray-300"
      }`}
    >
      {status}
    </span>
  );
}

export default function VolunteerApplicationsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [applications, setApplications] = useState<
    VolunteerApplication[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const fetchApplications = useCallback(async () => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required. Please login again.");
      }

      const result = await apiRequest<ApplicationsResponse>(
        "/api/volunteer-applications",
        {
          token,
          cache: "no-store",
        }
      );

      setApplications(result.applications || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load volunteer applications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending || !session?.user) return;

    setLoading(true);
    fetchApplications();
  }, [isPending, session, fetchApplications]);

  const reviewApplication = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    if (!id || updatingId) return;

    setUpdatingId(id);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again.");
      }

      const result = await apiRequest<ReviewResponse>(
        `/api/volunteer-applications/${id}`,
        {
          method: "PATCH",
          token,
          body: JSON.stringify({ status }),
        }
      );

      toast.success(result.message);
      await fetchApplications();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not review this application."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const pendingCount = applications.filter(
    (application) => application.status === "pending"
  ).length;

  const approvedCount = applications.filter(
    (application) => application.status === "approved"
  ).length;

  const rejectedCount = applications.filter(
    (application) => application.status === "rejected"
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-8 transition-colors duration-300">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#181818] via-[#291116] to-[#49101d] p-7 text-white shadow-lg sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-red-300">
            Administration
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Volunteer Applications
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
            Review volunteer applications and approve eligible donors to
            become LifeDrop volunteers.
          </p>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full border-[35px] border-red-400/10" />
        <div className="pointer-events-none absolute bottom-5 right-10 text-7xl font-black text-white/[0.04] sm:text-9xl">
          ♥
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">
            Application Overview
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Track and review all submitted volunteer applications.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-amber-100 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-amber-900/40 dark:bg-[#252525]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                Pending Applications
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600 dark:bg-amber-950/50 dark:text-amber-300">
                ◷
              </span>
            </div>

            <p className="mt-4 text-4xl font-extrabold text-amber-600 dark:text-amber-400">
              {loading ? "—" : pendingCount}
            </p>

            <p className="mt-2 text-xs font-medium text-gray-400 dark:text-gray-500">
              Awaiting administrator review
            </p>
          </div>

          <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-green-900/40 dark:bg-[#252525]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                Approved Applications
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-xl text-green-600 dark:bg-green-950/50 dark:text-green-300">
                ✓
              </span>
            </div>

            <p className="mt-4 text-4xl font-extrabold text-green-600 dark:text-green-400">
              {loading ? "—" : approvedCount}
            </p>

            <p className="mt-2 text-xs font-medium text-gray-400 dark:text-gray-500">
              Successfully approved volunteers
            </p>
          </div>

          <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-red-900/40 dark:bg-[#252525]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                Rejected Applications
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-xl text-[#C8102E] dark:bg-red-950/50 dark:text-red-300">
                ✕
              </span>
            </div>

            <p className="mt-4 text-4xl font-extrabold text-[#C8102E] dark:text-red-400">
              {loading ? "—" : rejectedCount}
            </p>

            <p className="mt-2 text-xs font-medium text-gray-400 dark:text-gray-500">
              Applications not approved
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-[#383838] dark:bg-[#252525] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">
              All Applications
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Review applicant information and application status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchApplications();
            }}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-5 py-3 text-sm font-bold text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#C8102E] disabled:opacity-50 dark:border-[#444] dark:bg-[#303030] dark:text-gray-200 dark:hover:border-red-800 dark:hover:bg-[#3a2027] dark:hover:text-red-300"
          >
            <span className="text-lg">↻</span>
            Refresh
          </button>
        </div>

        <div className="mt-7">
          {loading ? (
            <div className="flex min-h-56 items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E] dark:border-[#444] dark:border-t-red-500" />
            </div>
          ) : applications.length > 0 ? (
            <div className="space-y-5">
              {applications.map((application) => {
                const isUpdating = updatingId === application._id;

                return (
                  <article
                    key={application._id}
                    className="rounded-2xl border border-gray-100 bg-white p-5 transition duration-300 hover:border-red-200 hover:shadow-md dark:border-[#414141] dark:bg-[#202020] dark:hover:border-red-900 sm:p-6"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-center gap-4">
                        <ApplicantAvatar
                          name={application.name}
                          image={application.image}
                        />

                        <div className="min-w-0">
                          <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
                            {application.name}
                          </h3>

                          <p className="mt-1 break-all text-sm font-medium text-gray-500 dark:text-gray-400">
                            {application.email}
                          </p>

                          <p className="mt-2 text-xs font-medium text-gray-400 dark:text-gray-500">
                            Applied on {formatDate(application.createdAt)}
                          </p>
                        </div>
                      </div>

                      <StatusBadge status={application.status} />
                    </div>

                    <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50 p-5 transition-colors duration-300 dark:border-[#383838] dark:bg-[#292929]">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        Application Message
                      </p>

                      <p className="mt-3 whitespace-pre-wrap text-sm font-medium leading-7 text-gray-700 dark:text-gray-200">
                        {application.message?.trim() ||
                          "No additional message provided."}
                      </p>
                    </div>

                    {application.status === "pending" ? (
                      <div className="mt-5 flex flex-wrap justify-end gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            reviewApplication(application._id, "rejected")
                          }
                          disabled={Boolean(updatingId)}
                          className="rounded-xl border border-red-200 bg-white px-6 py-3 text-sm font-bold text-[#C8102E] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/60 dark:bg-[#2a2022] dark:text-red-300 dark:hover:bg-red-950/50"
                        >
                          {isUpdating ? "Processing..." : "Reject"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            reviewApplication(application._id, "approved")
                          }
                          disabled={Boolean(updatingId)}
                          className="rounded-xl bg-green-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-green-700 dark:hover:bg-green-600"
                        >
                          {isUpdating ? "Processing..." : "Approve"}
                        </button>
                      </div>
                    ) : (
                      <p className="mt-5 text-right text-xs font-semibold text-gray-400 dark:text-gray-500">
                        {application.reviewedAt
                          ? `Reviewed on ${formatDate(application.reviewedAt)}`
                          : "Application reviewed"}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center dark:border-[#444]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl text-[#C8102E] dark:bg-[#3a2027] dark:text-red-400">
                ♥
              </div>

              <h3 className="mt-5 text-lg font-extrabold text-gray-900 dark:text-white">
                No Volunteer Applications Yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
                Volunteer applications will appear here when donors submit
                their requests.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}