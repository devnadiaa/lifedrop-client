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
        className="h-12 w-12 shrink-0 rounded-full border border-gray-100 object-cover"
      />
    );
  }

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-50 text-xl font-bold text-[#C8102E]">
      {name?.charAt(0)?.toUpperCase() || "V"}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${
        styles[status] || "bg-gray-100 text-gray-600"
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
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#181818] to-[#3A1119] p-7 text-white shadow-lg sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-red-300">
            Administration
          </p>

          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Volunteer Applications
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-300 sm:text-base">
            Review volunteer applications and approve eligible donors to
            become LifeDrop volunteers.
          </p>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full border-[35px] border-red-400/10" />
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-gray-900">
            Application Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Track and review all submitted volunteer applications.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-gray-500">
              Pending Applications
            </p>
            <p className="mt-3 text-3xl font-extrabold text-amber-600">
              {loading ? "—" : pendingCount}
            </p>
          </div>

          <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-gray-500">
              Approved Applications
            </p>
            <p className="mt-3 text-3xl font-extrabold text-green-600">
              {loading ? "—" : approvedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-gray-500">
              Rejected Applications
            </p>
            <p className="mt-3 text-3xl font-extrabold text-[#C8102E]">
              {loading ? "—" : rejectedCount}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900">
              All Applications
            </h2>
            <p className="mt-1 text-sm text-gray-500">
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
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            ↻ Refresh
          </button>
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="flex min-h-56 items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
            </div>
          ) : applications.length > 0 ? (
            <div className="space-y-4">
              {applications.map((application) => {
                const isUpdating = updatingId === application._id;

                return (
                  <article
                    key={application._id}
                    className="rounded-2xl border border-gray-100 p-5 transition hover:border-red-100 hover:shadow-sm"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <ApplicantAvatar
                          name={application.name}
                          image={application.image}
                        />

                        <div className="min-w-0">
                          <h3 className="font-bold text-gray-900">
                            {application.name}
                          </h3>
                          <p className="mt-1 break-all text-sm text-gray-500">
                            {application.email}
                          </p>
                          <p className="mt-2 text-xs text-gray-400">
                            Applied on {formatDate(application.createdAt)}
                          </p>
                        </div>
                      </div>

                      <StatusBadge status={application.status} />
                    </div>

                    <div className="mt-5 rounded-xl bg-gray-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                        Application Message
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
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
                          className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-bold text-[#C8102E] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isUpdating ? "Processing..." : "Reject"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            reviewApplication(application._id, "approved")
                          }
                          disabled={Boolean(updatingId)}
                          className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isUpdating ? "Processing..." : "Approve"}
                        </button>
                      </div>
                    ) : (
                      <p className="mt-4 text-right text-xs text-gray-400">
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
            <div className="py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl text-[#C8102E]">
                ♥
              </div>

              <h3 className="mt-4 font-bold text-gray-900">
                No Volunteer Applications Yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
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