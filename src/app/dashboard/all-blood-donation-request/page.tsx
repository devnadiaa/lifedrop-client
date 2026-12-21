"use client";

import { useEffect, useState } from "react";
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
  donationDate?: string;
  donationTime?: string;
  status: string;
  requesterName?: string;
  donorName?: string;
};

type RequestsResponse = {
  success: boolean;
  total: number;
  donationRequests: DonationRequest[];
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
      return "bg-amber-50 text-amber-700 ring-amber-200";
    case "inprogress":
      return "bg-blue-50 text-blue-700 ring-blue-200";
    case "done":
      return "bg-green-50 text-green-700 ring-green-200";
    case "canceled":
      return "bg-gray-100 text-gray-600 ring-gray-200";
    default:
      return "bg-gray-100 text-gray-600 ring-gray-200";
  }
};

export default function AllBloodDonationRequestsPage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;
  const role = user?.role?.toLowerCase();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (isPending || !session?.user) return;

    const loadRequests = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication required.");
        }

        const endpoint =
          filter === "all"
            ? "/api/donation-requests/manage/all"
            : `/api/donation-requests/manage/all?status=${filter}`;

        const result = await apiRequest<RequestsResponse>(endpoint, {
          token,
          cache: "no-store",
        });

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
    };

    loadRequests();
  }, [filter, isPending, session]);

  const updateStatus = async (id: string, status: string) => {
    try {
      setUpdatingId(id);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      await apiRequest(`/api/donation-requests/manage/${id}/status`, {
        method: "PATCH",
        token,
        body: JSON.stringify({ status }),
      });

      toast.success("Request status updated.");

      setRequests((current) =>
        current.map((request) =>
          request._id === id ? { ...request, status } : request
        )
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to update status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = {
    all: requests.length,
    pending: requests.filter((request) => request.status === "pending").length,
    inprogress: requests.filter((request) => request.status === "inprogress").length,
    done: requests.filter((request) => request.status === "done").length,
    canceled: requests.filter((request) => request.status === "canceled").length,
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading donation requests...
          </p>
        </div>
      </div>
    );
  }

  if (role !== "admin" && role !== "volunteer") {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
        <p className="font-semibold text-red-700">Access denied.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-10">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#181818] to-[#54121f] p-7 text-white shadow-xl sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-red-100">
            <span>♥</span>
            LifeDrop Management
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
            Blood Donation Requests
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
            Manage donation requests, monitor their progress, and help connect
            blood donors with people in need.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-xs text-gray-300">Total Requests</p>
              <p className="mt-1 text-2xl font-extrabold">{counts.all}</p>
            </div>

            <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-xs text-gray-300">Pending Requests</p>
              <p className="mt-1 text-2xl font-extrabold">{counts.pending}</p>
            </div>
          </div>
        </div>

        <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="absolute -bottom-32 right-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
      </section>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {[
          {
            label: "Total Requests",
            value: counts.all,
            icon: "▤",
            color: "text-gray-800",
            bg: "bg-gray-100",
          },
          {
            label: "Pending",
            value: counts.pending,
            icon: "◷",
            color: "text-amber-700",
            bg: "bg-amber-50",
          },
          {
            label: "In Progress",
            value: counts.inprogress,
            icon: "↗",
            color: "text-blue-700",
            bg: "bg-blue-50",
          },
          {
            label: "Completed",
            value: counts.done,
            icon: "✓",
            color: "text-green-700",
            bg: "bg-green-50",
          },
          {
            label: "Canceled",
            value: counts.canceled,
            icon: "×",
            color: "text-gray-600",
            bg: "bg-gray-100",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${item.bg} ${item.color}`}
            >
              {item.icon}
            </div>
            <p className="mt-4 text-2xl font-extrabold text-gray-900">
              {item.value}
            </p>
            <p className="mt-1 text-xs font-medium text-gray-500 sm:text-sm">
              {item.label}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900">
              Manage Requests
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Review and update blood donation request statuses.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 shadow-sm">
            Showing {requests.length} requests
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                setLoading(true);
                setFilter(option.value);
              }}
              className={`shrink-0 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                filter === option.value
                  ? "bg-[#C8102E] text-white shadow-md shadow-red-200"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-red-200 hover:bg-red-50 hover:text-[#C8102E]"
              }`}
            >
              {option.label}
              <span className="ml-2 opacity-80">
                {counts[option.value as keyof typeof counts]}
              </span>
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
            <h3 className="font-bold text-gray-900">Donation Request List</h3>
            <p className="mt-1 text-xs text-gray-500">
              Request details and management actions
            </p>
          </div>

          {requests.length === 0 ? (
            <div className="px-5 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl text-[#C8102E]">
                ♥
              </div>
              <h3 className="mt-5 text-lg font-bold text-gray-900">
                No donation requests found
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                There are no requests in this category right now. New donation
                requests will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {requests.map((request) => (
                <article
                  key={request._id}
                  className="p-5 transition hover:bg-gray-50/70 sm:p-6"
                >
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex min-w-0 flex-1 gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-xl font-extrabold text-[#C8102E]">
                        {request.recipientBloodGroup || "♥"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-base font-extrabold text-gray-900">
                            {request.recipientName || request.requesterName || "Recipient information unavailable"}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${getStatusStyle(request.status)}`}
                          >
                            {request.status === "inprogress"
                              ? "In Progress"
                              : request.status}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-gray-500">
                          {request.hospitalName || "Hospital not provided"}
                        </p>

                        <div className="mt-4 grid gap-3 text-sm text-gray-600 sm:grid-cols-2 lg:grid-cols-3">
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
                            <span>{request.donationDate || "Date unavailable"}</span>
                          </div>

                          <div className="flex items-start gap-2">
                            <span className="text-[#C8102E]">◷</span>
                            <span>{request.donationTime || "Time unavailable"}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                      {role === "admin" && request.status !== "done" && (
                        <>
                          {request.status !== "inprogress" && (
                            <button
                              disabled={updatingId === request._id}
                              onClick={() =>
                                updateStatus(request._id, "inprogress")
                              }
                              className="rounded-xl bg-blue-50 px-4 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                            >
                              In Progress
                            </button>
                          )}

                          <button
                            disabled={updatingId === request._id}
                            onClick={() => updateStatus(request._id, "done")}
                            className="rounded-xl bg-green-50 px-4 py-2.5 text-xs font-bold text-green-700 transition hover:bg-green-100 disabled:opacity-50"
                          >
                            Done
                          </button>

                          {request.status !== "canceled" && (
                            <button
                              disabled={updatingId === request._id}
                              onClick={() =>
                                updateStatus(request._id, "canceled")
                              }
                              className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-[#C8102E] transition hover:bg-red-100 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          )}
                        </>
                      )}

                      {role === "volunteer" &&
                        request.status === "inprogress" && (
                          <>
                            <button
                              disabled={updatingId === request._id}
                              onClick={() => updateStatus(request._id, "done")}
                              className="rounded-xl bg-green-50 px-4 py-2.5 text-xs font-bold text-green-700 transition hover:bg-green-100 disabled:opacity-50"
                            >
                              Done
                            </button>

                            <button
                              disabled={updatingId === request._id}
                              onClick={() =>
                                updateStatus(request._id, "canceled")
                              }
                              className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-[#C8102E] transition hover:bg-red-100 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </>
                        )}

                      {updatingId === request._id && (
                        <span className="text-xs font-medium text-gray-400">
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
    </div>
  );
}