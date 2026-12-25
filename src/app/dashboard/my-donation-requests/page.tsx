"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type DonationRequest = {
  _id: string;
  recipientName: string;
  recipientBloodGroup: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: string;
  donorName?: string;
  donorEmail?: string;
};

type RequestsResponse = {
  success: boolean;
  total: number;
  donationRequests: DonationRequest[];
};

const filters = [
  { value: "all", label: "All Requests" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

const statusStyles: Record<string, string> = {
  pending:
    "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30",
  inprogress:
    "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/30",
  done:
    "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30",
  canceled:
    "bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/30",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Completed",
  canceled: "Canceled",
};

const formatTime = (time: string) => {
  if (!time) return "Time unavailable";

  const value = time.trim();
  const match = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);

  if (!match) return value;

  const hours = Number(match[1]);
  const minutes = match[2];

  if (hours > 23 || hours < 0) return value;

  const period = hours >= 12 ? "PM" : "AM";
  const formattedHours = hours % 12 || 12;

  return `${formattedHours}:${minutes} ${period}`;
};

const cardStyle =
  "rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-colors dark:border-white/10 dark:bg-[#202124]";

const textPrimary = "text-gray-900 dark:text-gray-100";
const textSecondary = "text-gray-500 dark:text-gray-400";

export default function MyDonationRequestsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] =
    useState<DonationRequest | null>(null);
  const [viewingRequest, setViewingRequest] =
    useState<DonationRequest | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadRequests = useCallback(async () => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const endpoint =
        filter === "all"
          ? "/api/donation-requests"
          : `/api/donation-requests?status=${filter}`;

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
  }, [filter]);

  useEffect(() => {
    if (isPending || !session?.user) return;

    setLoading(true);
    loadRequests();
  }, [isPending, session, loadRequests]);

  const counts = useMemo(
    () => ({
      all: requests.length,
      pending: requests.filter((item) => item.status === "pending").length,
      inprogress: requests.filter((item) => item.status === "inprogress").length,
      done: requests.filter((item) => item.status === "done").length,
      canceled: requests.filter((item) => item.status === "canceled").length,
    }),
    [requests]
  );

  const deleteRequest = async () => {
    if (!selectedRequest) return;

    setDeleting(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      await apiRequest(`/api/donation-requests/${selectedRequest._id}`, {
        method: "DELETE",
        token,
      });

      setRequests((current) =>
        current.filter((request) => request._id !== selectedRequest._id)
      );

      toast.success("Donation request deleted successfully.");
      setSelectedRequest(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete donation request."
      );
    } finally {
      setDeleting(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-transparent">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E] dark:border-white/10 dark:border-t-[#E63946]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-8">
      <div className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-2xl border border-red-100 bg-gradient-to-r from-[#FFF5F5] via-white to-[#FFE5E8] p-6 dark:border-white/10 dark:bg-gradient-to-r dark:from-[#29191D] dark:via-[#1D1D1D] dark:to-[#35151D] sm:flex-row sm:items-center sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-red-200/30 blur-3xl dark:bg-red-600/10" />
        <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-red-100/50 blur-3xl dark:bg-red-500/10" />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-[#C8102E] dark:bg-red-500/15 dark:text-red-300">
            ♥ DONATION MANAGEMENT
          </span>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
            My Donation Requests
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-gray-600 dark:text-gray-300">
            Keep track of your blood donation requests and manage them from
            one place.
          </p>
        </div>

        <Link
          href="/dashboard/create-donation-request"
          className="relative z-10 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C8102E] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-200/40 transition hover:-translate-y-0.5 hover:bg-[#A30D25] dark:shadow-red-950/30"
        >
          <span className="text-xl leading-none">+</span>
          Create Request
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={cardStyle}>
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
              ▤
            </div>
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">
              ALL REQUESTS
            </span>
          </div>
          <p className={`mt-4 text-3xl font-extrabold ${textPrimary}`}>
            {counts.all}
          </p>
          <p className={`mt-1 text-sm ${textSecondary}`}>
            Total requests created
          </p>
        </div>

        <div className={cardStyle}>
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
              ◷
            </div>
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">
              PENDING
            </span>
          </div>
          <p className={`mt-4 text-3xl font-extrabold ${textPrimary}`}>
            {counts.pending}
          </p>
          <p className={`mt-1 text-sm ${textSecondary}`}>
            Waiting for a donor
          </p>
        </div>

        <div className={cardStyle}>
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              ⇄
            </div>
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">
              IN PROGRESS
            </span>
          </div>
          <p className={`mt-4 text-3xl font-extrabold ${textPrimary}`}>
            {counts.inprogress}
          </p>
          <p className={`mt-1 text-sm ${textSecondary}`}>Donor assigned</p>
        </div>

        <div className={cardStyle}>
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              ✓
            </div>
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">
              COMPLETED
            </span>
          </div>
          <p className={`mt-4 text-3xl font-extrabold ${textPrimary}`}>
            {counts.done}
          </p>
          <p className={`mt-1 text-sm ${textSecondary}`}>
            Successful donations
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-white/10 dark:bg-[#202124]">
        <div className="border-b border-gray-100 p-5 dark:border-white/10 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className={`text-lg font-extrabold ${textPrimary}`}>
                Donation Records
              </h2>
              <p className={`mt-1 text-sm ${textSecondary}`}>
                View and manage all your donation requests.
              </p>
            </div>

            <span className="w-fit rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-600 dark:bg-white/10 dark:text-gray-300">
              Showing {requests.length} requests
            </span>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  filter === item.value
                    ? "bg-[#C8102E] text-white shadow-md shadow-red-100 dark:shadow-red-950/30"
                    : "bg-gray-50 text-gray-500 hover:bg-red-50 hover:text-[#C8102E] dark:bg-white/5 dark:text-gray-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                }`}
              >
                {item.label}
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                    filter === item.value
                      ? "bg-white/20 text-white"
                      : "bg-white text-gray-500 dark:bg-white/10 dark:text-gray-400"
                  }`}
                >
                  {item.value === "all"
                    ? counts.all
                    : counts[item.value as keyof typeof counts]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {requests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-gray-50/80 text-xs uppercase tracking-wide text-gray-500 dark:bg-[#292A2D] dark:text-gray-400">
                <tr>
                  <th className="px-6 py-4 font-bold">Recipient</th>
                  <th className="px-6 py-4 font-bold">Blood Group</th>
                  <th className="px-6 py-4 font-bold">Location</th>
                  <th className="px-6 py-4 font-bold">Date & Time</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Donor</th>
                  <th className="px-6 py-4 text-center font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                {requests.map((request) => (
                  <tr
                    key={request._id}
                    className="transition hover:bg-red-50/30 dark:hover:bg-red-500/5"
                  >
                    <td className="px-6 py-5">
                      <p className={`font-bold ${textPrimary}`}>
                        {request.recipientName}
                      </p>
                      <p className={`mt-1 text-xs ${textSecondary}`}>
                        {request.hospitalName}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 font-extrabold text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
                        ♥ {request.recipientBloodGroup}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-gray-600 dark:text-gray-300">
                      <span className="mr-1 text-gray-400">⌖</span>
                      {request.recipientUpazila},{" "}
                      {request.recipientDistrict}
                    </td>

                    <td className="px-6 py-5 text-gray-600 dark:text-gray-300">
                      <p>{request.donationDate}</p>
                      <p className="mt-1 text-xs text-gray-400">
                        {formatTime(request.donationTime)}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${
                          statusStyles[request.status] ||
                          "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-white/10 dark:text-gray-300 dark:ring-white/10"
                        }`}
                      >
                        {statusLabels[request.status] || request.status}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      {request.donorName ? (
                        <span className="font-semibold text-gray-700 dark:text-gray-200">
                          {request.donorName}
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-gray-400">
                          Not assigned
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingRequest(request)}
                          title="View request"
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/20"
                        >
                          <span>⌕</span>
                        </button>

                        {request.status === "pending" && (
                          <>
                            <Link
                              href={`/dashboard/edit-donation-request/${request._id}`}
                              title="Edit request"
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20"
                            >
                              <span>✎</span>
                            </Link>

                            <button
                              onClick={() => setSelectedRequest(request)}
                              title="Delete request"
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-[#C8102E] transition hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                            >
                              <span>⌫</span>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
              ▤
            </div>

            <h3 className={`mt-5 text-lg font-bold ${textPrimary}`}>
              No donation requests found
            </h3>

            <p className={`mt-2 max-w-sm text-sm leading-6 ${textSecondary}`}>
              {filter === "all"
                ? "You have not created any donation requests yet."
                : `There are no ${statusLabels[filter]?.toLowerCase() || filter} requests right now.`}
            </p>

            {filter === "all" && (
              <Link
                href="/dashboard/create-donation-request"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
              >
                + Create Your First Request
              </Link>
            )}
          </div>
        )}
      </div>

      {viewingRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setViewingRequest(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:border dark:border-white/10 dark:bg-[#202124]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 bg-red-50/70 p-5 dark:border-white/10 dark:bg-[#29191D] sm:p-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#C8102E] dark:text-red-400">
                  Donation Request Details
                </span>
                <h2 className={`mt-1 text-xl font-extrabold ${textPrimary}`}>
                  {viewingRequest.recipientName}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setViewingRequest(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-xl text-gray-500 transition hover:bg-red-100 hover:text-[#C8102E] dark:bg-white/10 dark:text-gray-300 dark:hover:bg-red-500/20 dark:hover:text-red-400"
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Blood Group
                </p>
                <p className="mt-1 font-bold text-[#C8102E] dark:text-red-400">
                  ♥ {viewingRequest.recipientBloodGroup}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Status
                </p>
                <span
                  className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                    statusStyles[viewingRequest.status] ||
                    "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300"
                  }`}
                >
                  {statusLabels[viewingRequest.status] ||
                    viewingRequest.status}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Hospital Name
                </p>
                <p className="mt-1 font-semibold text-gray-800 dark:text-gray-200">
                  {viewingRequest.hospitalName || "Not provided"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Recipient Location
                </p>
                <p className="mt-1 font-semibold text-gray-800 dark:text-gray-200">
                  {viewingRequest.recipientUpazila},{" "}
                  {viewingRequest.recipientDistrict}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Donation Date
                </p>
                <p className="mt-1 font-semibold text-gray-800 dark:text-gray-200">
                  {viewingRequest.donationDate || "Not provided"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Donation Time
                </p>
                <p className="mt-1 font-semibold text-gray-800 dark:text-gray-200">
                  {formatTime(viewingRequest.donationTime)}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Full Address
                </p>
                <p className="mt-1 font-semibold leading-6 text-gray-800 dark:text-gray-200">
                  {viewingRequest.fullAddress || "Not provided"}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Additional Message
                </p>
                <p className="mt-1 whitespace-pre-wrap leading-6 text-gray-700 dark:text-gray-300">
                  {viewingRequest.requestMessage || "No additional message."}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-gray-400">
                  Assigned Donor
                </p>
                <p className="mt-1 font-semibold text-gray-800 dark:text-gray-200">
                  {viewingRequest.donorName || "Not assigned"}
                </p>
              </div>

              {viewingRequest.donorEmail && (
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">
                    Donor Email
                  </p>
                  <p className="mt-1 break-all font-semibold text-gray-800 dark:text-gray-200">
                    {viewingRequest.donorEmail}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-gray-100 p-5 dark:border-white/10 sm:px-6">
              <button
                type="button"
                onClick={() => setViewingRequest(null)}
                className="rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:border dark:border-white/10 dark:bg-[#202124]">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
              !
            </div>

            <h2 className={`mt-5 text-xl font-extrabold ${textPrimary}`}>
              Delete Donation Request?
            </h2>

            <p className={`mt-3 text-sm leading-6 ${textSecondary}`}>
              Are you sure you want to delete the request for{" "}
              <strong className="text-gray-800 dark:text-gray-100">
                {selectedRequest.recipientName}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setSelectedRequest(null)}
                disabled={deleting}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                onClick={deleteRequest}
                disabled={deleting}
                className="rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}