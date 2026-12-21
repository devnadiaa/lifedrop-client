"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type DonationRequest = {
  _id?: string;
  id?: string;
  recipientName?: string;
  recipientDistrict?: string;
  recipientUpazila?: string;
  hospitalName?: string;
  donationDate?: string;
  donationTime?: string;
  recipientBloodGroup?: string;
  bloodGroup?: string;
  status?: string;
  donor?: {
    name?: string;
    email?: string;
  };
  donorName?: string;
  donorEmail?: string;
};

type RequestsResponse = {
  success: boolean;
  total?: number;
  requests?: DonationRequest[];
  donationRequests?: DonationRequest[];
  message?: string;
};

type UserWithRole = {
  name?: string;
  email?: string;
};

function getRequestId(request: DonationRequest) {
  return request._id || request.id || "";
}

function formatDate(date?: string) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normalizeStatus(status?: string) {
  return (status || "pending").toLowerCase().replace(/[\s_-]/g, "");
}

function StatusBadge({ status }: { status?: string }) {
  const normalized = normalizeStatus(status);

  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    inprogress: "bg-blue-100 text-blue-700",
    done: "bg-green-100 text-green-700",
    canceled: "bg-gray-100 text-gray-600",
  };

  const label: Record<string, string> = {
    pending: "Pending",
    inprogress: "In Progress",
    done: "Done",
    canceled: "Canceled",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
        styles[normalized] || styles.pending
      }`}
    >
      {label[normalized] || status || "Pending"}
    </span>
  );
}

export default function DonorDashboardHome() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as UserWithRole | undefined;

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [selectedRequest, setSelectedRequest] =
    useState<DonationRequest | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRequests = useCallback(async () => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<RequestsResponse>(
        "/api/donation-requests",
        {
          token,
          cache: "no-store",
        }
      );

      const donationRequests =
        result.donationRequests || result.requests || [];

      setRequests(donationRequests);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load your donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending || !session?.user) return;

    setLoading(true);
    fetchRequests();
  }, [isPending, session, fetchRequests]);

  const pendingCount = requests.filter(
    (request) => normalizeStatus(request.status) === "pending"
  ).length;

  const inProgressCount = requests.filter(
    (request) => normalizeStatus(request.status) === "inprogress"
  ).length;

  const completedCount = requests.filter(
    (request) => normalizeStatus(request.status) === "done"
  ).length;

  const canceledCount = requests.filter(
    (request) => normalizeStatus(request.status) === "canceled"
  ).length;

  const recentRequests = requests.slice(0, 3);

  const updateStatus = async (id: string, status: string) => {
    if (!id) return;

    setUpdatingId(id);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again.");
      }

      await apiRequest(`/api/donation-requests/${id}/status`, {
        method: "PATCH",
        token,
        body: JSON.stringify({ status }),
      });

      toast.success(`Request marked as ${status}.`);
      await fetchRequests();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update request status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const deleteRequest = async () => {
    if (!selectedRequest) return;

    const id = getRequestId(selectedRequest);

    if (!id) {
      toast.error("Invalid donation request.");
      return;
    }

    setDeleting(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again.");
      }

      await apiRequest(`/api/donation-requests/${id}`, {
        method: "DELETE",
        token,
      });

      setRequests((current) =>
        current.filter((request) => getRequestId(request) !== id)
      );

      setSelectedRequest(null);
      toast.success("Donation request deleted successfully.");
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

  const summaryCards = [
    {
      title: "Total Requests",
      value: requests.length,
      description: "All your donation requests",
      icon: "▤",
      style: "bg-red-50 text-[#C8102E]",
    },
    {
      title: "Pending Requests",
      value: pendingCount,
      description: "Waiting for a donor",
      icon: "◷",
      style: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: inProgressCount,
      description: "Donation in progress",
      icon: "♥",
      style: "bg-blue-50 text-blue-600",
    },
    {
      title: "Completed",
      value: completedCount,
      description: "Successfully completed",
      icon: "✓",
      style: "bg-green-50 text-green-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#181818] to-[#3A1119] p-7 text-white shadow-lg sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-red-300">
            Donor Dashboard
          </p>

          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Welcome back, {user?.name || "Donor"}!
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-300 sm:text-base">
            Your generosity can save lives. Keep track of your blood donation
            requests and help someone get a second chance at life.
          </p>

          <Link
            href="/dashboard/create-donation-request"
            className="mt-6 inline-flex items-center rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
          >
            + Create Donation Request
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full border-[35px] border-red-400/10" />
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900">
            Donation Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            A quick summary of your blood donation activities.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-bold ${card.style}`}
                >
                  {card.icon}
                </div>

                <p className="text-3xl font-extrabold text-gray-900">
                  {loading ? "—" : card.value}
                </p>
              </div>

              <h3 className="mt-5 text-sm font-bold text-gray-800">
                {card.title}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-gray-900">
                Recent Donation Requests
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your latest donation requests and their current status.
              </p>
            </div>

            <Link
              href="/dashboard/my-donation-requests"
              className="text-sm font-bold text-[#C8102E] transition hover:text-[#970B22]"
            >
              View All →
            </Link>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-gray-100">
            {loading ? (
              <div className="flex min-h-48 items-center justify-center">
                <div className="h-9 w-9 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
              </div>
            ) : recentRequests.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {recentRequests.map((request) => {
                  const id = getRequestId(request);

                  return (
                    <div
                      key={id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-gray-900">
                          {request.recipientName || "Unknown Recipient"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {request.recipientUpazila},{" "}
                          {request.recipientDistrict}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {formatDate(request.donationDate)}
                          {request.donationTime
                            ? ` • ${request.donationTime}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-bold text-[#C8102E]">
                          {request.recipientBloodGroup ||
                            request.bloodGroup ||
                            "—"}
                        </span>

                        <StatusBadge status={request.status} />

                        <Link
                          href={`/dashboard/edit-donation-request/${id}`}
                          className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-700 transition hover:bg-gray-50"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="px-5 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-[#C8102E]">
                  ♡
                </div>

                <h3 className="mt-4 font-bold text-gray-900">
                  No Donation Requests Yet
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Create your first donation request to get started.
                </p>

                <Link
                  href="/dashboard/create-donation-request"
                  className="mt-5 inline-flex rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
                >
                  + Create Request
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-extrabold text-gray-900">
            Quick Actions
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage your donation activities.
          </p>

          <div className="mt-5 space-y-3">
            <Link
              href="/dashboard/create-donation-request"
              className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 transition hover:bg-red-100"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-xl font-bold text-[#C8102E]">
                +
              </span>

              <span>
                <span className="block text-sm font-bold text-gray-900">
                  Create Request
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  Request blood for someone
                </span>
              </span>
            </Link>

            <Link
              href="/dashboard/my-donation-requests"
              className="flex items-center gap-3 rounded-xl border border-gray-100 p-4 transition hover:bg-gray-50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-xl font-bold text-gray-700">
                ▤
              </span>

              <span>
                <span className="block text-sm font-bold text-gray-900">
                  My Donation Requests
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  View and manage your requests
                </span>
              </span>
            </Link>

            <Link
              href="/dashboard/profile"
              className="flex items-center gap-3 rounded-xl border border-gray-100 p-4 transition hover:bg-gray-50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-xl font-bold text-gray-700">
                ◎
              </span>

              <span>
                <span className="block text-sm font-bold text-gray-900">
                  My Profile
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  Manage your personal information
                </span>
              </span>
            </Link>
          </div>

          <div className="mt-5 rounded-xl bg-gray-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Request Summary
            </p>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Pending</span>
                <span className="font-bold text-amber-600">
                  {loading ? "—" : pendingCount}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">In Progress</span>
                <span className="font-bold text-blue-600">
                  {loading ? "—" : inProgressCount}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Completed</span>
                <span className="font-bold text-green-600">
                  {loading ? "—" : completedCount}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Canceled</span>
                <span className="font-bold text-gray-600">
                  {loading ? "—" : canceledCount}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-[#C8102E]">
              !
            </div>

            <h2 className="mt-4 text-xl font-extrabold text-gray-900">
              Delete Donation Request?
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Are you sure you want to delete the request for{" "}
              <strong className="text-gray-800">
                {selectedRequest.recipientName}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                disabled={deleting}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={deleteRequest}
                disabled={deleting}
                className="rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white hover:bg-[#A30D25] disabled:opacity-60"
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