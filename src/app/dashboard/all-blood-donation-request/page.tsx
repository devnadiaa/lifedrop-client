"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type DonationRequest = {
  _id: string;
  recipientName?: string;
  recipientBloodGroup?: string;
  recipientDistrict?: string;
  recipientUpazila?: string;
  hospitalName?: string;
  fullAddress?: string;
  donationDate?: string;
  donationTime?: string;
  requestMessage?: string;
  status: string;
  requesterId?: string;
  requesterName?: string;
  requesterEmail?: string;
  donorId?: string | null;
  donorName?: string | null;
  donorEmail?: string | null;
  createdAt?: string;
};

type RequestsResponse = {
  success: boolean;
  total: number;
  donationRequests: DonationRequest[];
  message?: string;
};

const statusOptions = [
  { label: "All Requests", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "inprogress" },
  { label: "Completed", value: "done" },
  { label: "Canceled", value: "canceled" },
];

const getStatusStyle = (status: string) => {
  switch (status) {
    case "pending":
      return "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:ring-amber-800";
    case "inprogress":
      return "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:ring-blue-800";
    case "done":
      return "bg-green-50 text-green-700 ring-green-200 dark:bg-green-950 dark:text-green-300 dark:ring-green-800";
    case "canceled":
      return "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:ring-gray-600";
    default:
      return "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:ring-gray-600";
  }
};

const formatDate = (date?: string) => {
  if (!date) return "Not provided";

  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time?: string) => {
  if (!time) return "Time unavailable";

  const value = time.trim();
  const match24 = value.match(/^([01]\d|2[0-3]):([0-5]\d)$/);

  if (match24) {
    const hours = Number(match24[1]);
    const minutes = match24[2];
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;

    return `${displayHours}:${minutes} ${period}`;
  }

  const match12 = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (match12) {
    return `${Number(match12[1])}:${match12[2]} ${match12[3].toUpperCase()}`;
  }

  return value;
};

export default function AllBloodDonationRequestsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as { role?: string } | undefined;
  const role = user?.role?.toLowerCase();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] =
    useState<DonationRequest | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<DonationRequest | null>(null);

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<RequestsResponse>(
        "/api/donation-requests/manage/all",
        {
          token,
          cache: "no-store",
        }
      );

      setRequests(result.donationRequests || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending || !session?.user) return;

    if (role !== "admin" && role !== "volunteer") {
      setLoading(false);
      return;
    }

    loadRequests();
  }, [isPending, session, role, loadRequests]);

  const filteredRequests = useMemo(() => {
    if (filter === "all") return requests;

    return requests.filter((request) => request.status === filter);
  }, [requests, filter]);

  const counts = useMemo(
    () => ({
      all: requests.length,
      pending: requests.filter((request) => request.status === "pending")
        .length,
      inprogress: requests.filter(
        (request) => request.status === "inprogress"
      ).length,
      done: requests.filter((request) => request.status === "done").length,
      canceled: requests.filter((request) => request.status === "canceled")
        .length,
    }),
    [requests]
  );

  const updateStatus = async (id: string, status: string) => {
    try {
      setUpdatingId(id);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<{ success: boolean; message?: string }>(
        `/api/donation-requests/manage/${id}/status`,
        {
          method: "PATCH",
          token,
          body: JSON.stringify({ status }),
        }
      );

      toast.success(result.message || "Request status updated.");

      const updatedFields =
        status === "pending"
          ? {
              donorId: null,
              donorName: null,
              donorEmail: null,
            }
          : {};

      setRequests((current) =>
        current.map((request) =>
          request._id === id
            ? {
                ...request,
                status,
                ...updatedFields,
              }
            : request
        )
      );

      setSelectedRequest((current) =>
        current?._id === id
          ? {
              ...current,
              status,
              ...updatedFields,
            }
          : current
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to update status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteRequest = async () => {
    if (!deleteTarget) return;

    try {
      setDeletingId(deleteTarget._id);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<{ success: boolean; message?: string }>(
        `/api/donation-requests/manage/${deleteTarget._id}`,
        {
          method: "DELETE",
          token,
        }
      );

      toast.success(result.message || "Donation request deleted.");

      setRequests((current) =>
        current.filter((request) => request._id !== deleteTarget._id)
      );

      if (selectedRequest?._id === deleteTarget._id) {
        setSelectedRequest(null);
      }

      setDeleteTarget(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to delete request."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/dashboard/edit-donation-request/${id}`);
  };

  const getContactEmail = (request: DonationRequest) => {
    if (
      role !== "volunteer" ||
      request.status !== "inprogress" ||
      !request.donorEmail
    ) {
      return "";
    }

    const subject = encodeURIComponent(
      `LifeDrop Blood Donation - ${request.recipientName || "Donation Request"}`
    );

    const body = encodeURIComponent(
      `Hello ${request.donorName || "Donor"},\n\n` +
        `I am contacting you regarding your confirmed blood donation through LifeDrop.\n\n` +
        `Recipient: ${request.recipientName || "Not provided"}\n` +
        `Blood Group: ${request.recipientBloodGroup || "Not provided"}\n` +
        `Hospital: ${request.hospitalName || "Not provided"}\n` +
        `Location: ${request.recipientUpazila || ""}, ${request.recipientDistrict || ""}\n` +
        `Donation Date: ${formatDate(request.donationDate)}\n` +
        `Donation Time: ${formatTime(request.donationTime)}\n\n` +
        `Please let us know your availability and coordinate the donation details.\n\n` +
        `Thank you,\nLifeDrop Volunteer Team`
    );

    return `mailto:${request.donorEmail}?subject=${subject}&body=${body}`;
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
          <p className="mt-4 text-sm font-medium text-gray-500 dark:text-gray-400">
            Loading donation requests...
          </p>
        </div>
      </div>
    );
  }

  if (!session?.user || (role !== "admin" && role !== "volunteer")) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950">
        <p className="font-semibold text-red-700 dark:text-red-300">
          Access denied.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-10 text-gray-900 dark:text-gray-100">
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-[#181818] via-[#45101D] to-[#A50D25] p-7 text-white shadow-xl transition-colors duration-300 dark:from-[#080808] dark:via-[#1D1115] dark:to-[#551326] sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-32 right-24 h-72 w-72 rounded-full border-[35px] border-white/[0.06]" />

        <div className="pointer-events-none absolute right-10 top-1/2 hidden h-40 w-40 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] shadow-2xl backdrop-blur-sm lg:flex">
          <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-6xl text-white/90 shadow-inner">
            ♥
          </div>
        </div>

        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-white shadow-sm backdrop-blur-md">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-sm text-red-200">
              ♥
            </span>
            LIFEDROP MANAGEMENT
          </div>

          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-red-200 sm:text-sm">
            Community & Donation Coordination
          </p>

          <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            Blood Donation Requests
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            {role === "admin"
              ? "Manage donation requests, review details, and monitor every donation."
              : "Review donation requests and help connect blood donors with people in need."}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 shadow-sm backdrop-blur-md">
              <p className="text-xs font-medium text-white/65">
                Total Requests
              </p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                {counts.all}
              </p>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 shadow-sm backdrop-blur-md">
              <p className="text-xs font-medium text-white/65">
                Pending Requests
              </p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                {counts.pending}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {[
          {
            label: "Total Requests",
            value: counts.all,
            icon: "▤",
            color: "text-gray-800 dark:text-gray-200",
            bg: "bg-gray-100 dark:bg-gray-700",
          },
          {
            label: "Pending",
            value: counts.pending,
            icon: "◷",
            color: "text-amber-700 dark:text-amber-300",
            bg: "bg-amber-50 dark:bg-amber-950",
          },
          {
            label: "In Progress",
            value: counts.inprogress,
            icon: "↗",
            color: "text-blue-700 dark:text-blue-300",
            bg: "bg-blue-50 dark:bg-blue-950",
          },
          {
            label: "Completed",
            value: counts.done,
            icon: "✓",
            color: "text-green-700 dark:text-green-300",
            bg: "bg-green-50 dark:bg-green-950",
          },
          {
            label: "Canceled",
            value: counts.canceled,
            icon: "×",
            color: "text-gray-600 dark:text-gray-300",
            bg: "bg-gray-100 dark:bg-gray-700",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md dark:border-gray-700 dark:bg-[#252525]"
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${item.bg} ${item.color}`}
            >
              {item.icon}
            </div>
            <p className="mt-4 text-2xl font-extrabold text-gray-900 dark:text-white">
              {item.value}
            </p>
            <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400 sm:text-sm">
              {item.label}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">
              Manage Requests
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Review donation requests and their current status.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 shadow-sm dark:border-gray-700 dark:bg-[#252525] dark:text-gray-300">
              Showing {filteredRequests.length} of {requests.length} requests
            </div>

            <button
              onClick={loadRequests}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-[#252525] dark:text-gray-300 dark:hover:bg-[#333333]"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={`shrink-0 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                filter === option.value
                  ? "bg-[#C8102E] text-white shadow-md shadow-red-200 dark:shadow-none"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-red-200 hover:bg-red-50 hover:text-[#C8102E] dark:border-gray-700 dark:bg-[#252525] dark:text-gray-300 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-300"
              }`}
            >
              {option.label}
              <span className="ml-2 opacity-80">
                {counts[option.value as keyof typeof counts]}
              </span>
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-[#252525]">
          <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-700 sm:px-6">
            <h3 className="font-bold text-gray-900 dark:text-white">
              Donation Request List
            </h3>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Request details and management actions
            </p>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="px-5 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl text-[#C8102E] dark:bg-red-950">
                ♥
              </div>
              <h3 className="mt-5 text-lg font-bold text-gray-900 dark:text-white">
                No donation requests found
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500 dark:text-gray-400">
                There are no requests in this category right now. New donation
                requests will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredRequests.map((request) => (
                <article
                  key={request._id}
                  className="p-5 transition hover:bg-gray-50/70 dark:hover:bg-[#303030] sm:p-6"
                >
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex min-w-0 flex-1 gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-xl font-extrabold text-[#C8102E] dark:bg-red-950 dark:text-red-300">
                        {request.recipientBloodGroup || "♥"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
                            {request.recipientName ||
                              "Recipient information unavailable"}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${getStatusStyle(request.status)}`}
                          >
                            {request.status === "inprogress"
                              ? "In Progress"
                              : request.status}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          {request.hospitalName || "Hospital not provided"}
                        </p>

                        <div className="mt-4 grid gap-3 text-sm text-gray-600 dark:text-gray-300 sm:grid-cols-2 lg:grid-cols-3">
                          <div className="flex items-start gap-2">
                            <span className="text-[#C8102E]">⌖</span>
                            <span>
                              {request.recipientUpazila || "—"}
                              {request.recipientDistrict
                                ? `, ${request.recipientDistrict}`
                                : ""}
                              {!request.recipientUpazila &&
                                !request.recipientDistrict &&
                                "Location unavailable"}
                            </span>
                          </div>

                          <div className="flex items-start gap-2">
                            <span className="text-[#C8102E]">▦</span>
                            <span>{formatDate(request.donationDate)}</span>
                          </div>

                          <div className="flex items-start gap-2">
                            <span className="text-[#C8102E]">◷</span>
                            <span>{formatTime(request.donationTime)}</span>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                          <span>
                            Requested by:{" "}
                            <strong className="text-gray-700 dark:text-gray-200">
                              {request.requesterName || "Not available"}
                            </strong>
                          </span>

                          {request.donorName && (
                            <span>
                              Donor:{" "}
                              <strong className="text-gray-700 dark:text-gray-200">
                                {request.donorName}
                              </strong>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                      <button
                        onClick={() => setSelectedRequest(request)}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#C8102E] dark:border-gray-600 dark:bg-[#202020] dark:text-gray-200 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-300"
                      >
                        View
                      </button>

                      {role === "admin" && (
                        <>
                          {["pending", "inprogress"].includes(request.status) && (
                            <button
                              onClick={() => handleEdit(request._id)}
                              className="rounded-xl bg-blue-50 px-4 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900"
                            >
                              Edit
                            </button>
                          )}

                          <button
                            onClick={() => setDeleteTarget(request)}
                            className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-[#C8102E] transition hover:bg-red-100 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"
                          >
                            Delete
                          </button>

                          {request.status === "inprogress" && (
                            <>
                              <button
                                disabled={updatingId === request._id}
                                onClick={() =>
                                  updateStatus(request._id, "done")
                                }
                                className="rounded-xl bg-green-50 px-4 py-2.5 text-xs font-bold text-green-700 transition hover:bg-green-100 disabled:opacity-50 dark:bg-green-950 dark:text-green-300 dark:hover:bg-green-900"
                              >
                                Done
                              </button>

                              <button
                                disabled={updatingId === request._id}
                                onClick={() =>
                                  updateStatus(request._id, "canceled")
                                }
                                className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-[#C8102E] transition hover:bg-red-100 disabled:opacity-50 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"
                              >
                                Cancel
                              </button>
                            </>
                          )}

                          {(request.status === "inprogress" ||
                            request.status === "canceled") && (
                            <button
                              disabled={updatingId === request._id}
                              onClick={() =>
                                updateStatus(request._id, "pending")
                              }
                              className="rounded-xl bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50 dark:bg-amber-950 dark:text-amber-300 dark:hover:bg-amber-900"
                            >
                              Reset
                            </button>
                          )}
                        </>
                      )}

                      {role === "volunteer" &&
                        request.status === "inprogress" && (
                          <>
                            <button
                              disabled={updatingId === request._id}
                              onClick={() =>
                                updateStatus(request._id, "done")
                              }
                              className="rounded-xl bg-green-50 px-4 py-2.5 text-xs font-bold text-green-700 transition hover:bg-green-100 disabled:opacity-50 dark:bg-green-950 dark:text-green-300 dark:hover:bg-green-900"
                            >
                              Done
                            </button>

                            <button
                              disabled={updatingId === request._id}
                              onClick={() =>
                                updateStatus(request._id, "canceled")
                              }
                              className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-[#C8102E] transition hover:bg-red-100 disabled:opacity-50 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"
                            >
                              Cancel
                            </button>
                          </>
                        )}

                      {updatingId === request._id && (
                        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
                          Updating...
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-[#252525] sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5 dark:border-gray-700">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#C8102E]">
                  LifeDrop Request Details
                </p>
                <h2 className="mt-2 text-xl font-extrabold text-gray-900 dark:text-white">
                  {selectedRequest.recipientName || "Donation Request"}
                </h2>
                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${getStatusStyle(selectedRequest.status)}`}
                >
                  {selectedRequest.status === "inprogress"
                    ? "In Progress"
                    : selectedRequest.status}
                </span>
              </div>

              <button
                onClick={() => setSelectedRequest(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {[
                ["Blood Group", selectedRequest.recipientBloodGroup],
                ["Hospital", selectedRequest.hospitalName],
                ["District", selectedRequest.recipientDistrict],
                ["Upazila", selectedRequest.recipientUpazila],
                ["Donation Date", formatDate(selectedRequest.donationDate)],
                ["Donation Time", formatTime(selectedRequest.donationTime)],
                ["Requester Name", selectedRequest.requesterName],
                ...(role === "admin"
                  ? [["Requester Email", selectedRequest.requesterEmail]]
                  : []),
                ["Donor Name", selectedRequest.donorName],
                ...(role === "admin" || role === "volunteer"
                  ? [["Donor Email", selectedRequest.donorEmail]]
                  : []),
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl bg-gray-50 p-4 dark:bg-[#1E1E1E]"
                >
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                    {label}
                  </p>
                  <p className="mt-1 break-words text-sm font-bold text-gray-900 dark:text-gray-100">
                    {value || "Not available"}
                  </p>
                </div>
              ))}
            </div>

            {role === "volunteer" &&
              selectedRequest.status === "inprogress" &&
              selectedRequest.donorEmail && (
                <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-5 dark:border-blue-900 dark:bg-blue-950/40">
                  <h3 className="font-bold text-blue-900 dark:text-blue-200">
                    Contact Donor
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-blue-800 dark:text-blue-300">
                    Contact the donor to coordinate the donation and confirm
                    availability.
                  </p>

                  <a
                    href={getContactEmail(selectedRequest)}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
                  >
                    <span>✉</span>
                    Contact Donor
                  </a>
                </div>
              )}

            <div className="mt-5 rounded-xl bg-gray-50 p-4 dark:bg-[#1E1E1E]">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Full Address
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-800 dark:text-gray-200">
                {selectedRequest.fullAddress || "Not provided"}
              </p>
            </div>

            <div className="mt-4 rounded-xl bg-gray-50 p-4 dark:bg-[#1E1E1E]">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Additional Message
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-800 dark:text-gray-200">
                {selectedRequest.requestMessage || "No additional message"}
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedRequest(null)}
                className="rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-7 shadow-2xl dark:border-gray-700 dark:bg-[#252525]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl text-[#C8102E] dark:bg-red-950 dark:text-red-300">
              !
            </div>

            <h2 className="mt-5 text-center text-xl font-extrabold text-gray-900 dark:text-white">
              Delete Donation Request?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-gray-500 dark:text-gray-400">
              Are you sure you want to delete the request for{" "}
              <strong className="text-gray-800 dark:text-gray-200">
                {deleteTarget.recipientName || "this recipient"}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-7 flex justify-center gap-3">
              <button
                disabled={deletingId !== null}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Keep Request
              </button>

              <button
                disabled={deletingId !== null}
                onClick={deleteRequest}
                className="rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white hover:bg-[#A30D25] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deletingId ? "Deleting..." : "Delete Request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
