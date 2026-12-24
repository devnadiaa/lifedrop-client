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

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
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
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    inprogress: "bg-blue-50 text-blue-700 ring-blue-200",
    done: "bg-green-50 text-green-700 ring-green-200",
    canceled: "bg-gray-100 text-gray-600 ring-gray-200",
  };

  const labels: Record<string, string> = {
    pending: "Pending",
    inprogress: "In Progress",
    done: "Completed",
    canceled: "Canceled",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${
        styles[normalized] || styles.pending
      }`}
    >
      {labels[normalized] || status || "Pending"}
    </span>
  );
}

const statusColors: Record<string, string> = {
  pending: "#F59E0B",
  inprogress: "#3B82F6",
  done: "#16A34A",
  canceled: "#9CA3AF",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Completed",
  canceled: "Canceled",
};

export default function DonorDashboardHome() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as UserWithRole | undefined;

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);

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

  const totalStatusRequests =
    pendingCount + inProgressCount + completedCount + canceledCount;

  const donutBackground = (() => {
    if (totalStatusRequests === 0) {
      return "#E5E7EB";
    }

    const segments = [
      { count: pendingCount, color: statusColors.pending },
      { count: inProgressCount, color: statusColors.inprogress },
      { count: completedCount, color: statusColors.done },
      { count: canceledCount, color: statusColors.canceled },
    ];

    let currentPercentage = 0;

    const gradientSegments = segments
      .filter((item) => item.count > 0)
      .map((item) => {
        const percentage = (item.count / totalStatusRequests) * 100;
        const start = currentPercentage;
        currentPercentage += percentage;

        return `${item.color} ${start}% ${currentPercentage}%`;
      });

    return `conic-gradient(${gradientSegments.join(", ")})`;
  })();

  const summaryCards = [
    {
      title: "Total Requests",
      value: requests.length,
      description: "All your donation requests",
      icon: "▤",
      iconStyle: "bg-red-50 text-[#C8102E]",
      borderStyle: "border-t-[#C8102E]",
    },
    {
      title: "Pending",
      value: pendingCount,
      description: "Waiting for a donor",
      icon: "◷",
      iconStyle: "bg-amber-50 text-amber-600",
      borderStyle: "border-t-amber-400",
    },
    {
      title: "In Progress",
      value: inProgressCount,
      description: "Donation in progress",
      icon: "♥",
      iconStyle: "bg-blue-50 text-blue-600",
      borderStyle: "border-t-blue-500",
    },
    {
      title: "Completed",
      value: completedCount,
      description: "Successfully completed",
      icon: "✓",
      iconStyle: "bg-green-50 text-green-600",
      borderStyle: "border-t-green-500",
    },
    {
      title: "Canceled",
      value: canceledCount,
      description: "Canceled requests",
      icon: "×",
      iconStyle: "bg-gray-100 text-gray-600",
      borderStyle: "border-t-gray-400",
    },
  ];

  const quickActions = [
    {
      title: "Create Request",
      description: "Request blood for someone",
      href: "/dashboard/create-donation-request",
      icon: "+",
      style: "bg-red-50 text-[#C8102E]",
    },
    {
      title: "My Donation Requests",
      description: "View and manage your requests",
      href: "/dashboard/my-donation-requests",
      icon: "▤",
      style: "bg-blue-50 text-blue-600",
    },
    {
      title: "My Donation History",
      description: "View your donation history",
      href: "/dashboard/my-donation-history",
      icon: "♥",
      style: "bg-green-50 text-green-600",
    },
    {
      title: "My Profile",
      description: "Manage your personal information",
      href: "/dashboard/profile",
      icon: "◎",
      style: "bg-purple-50 text-purple-600",
    },
  ];

  const analyticsItems = [
    { status: "pending", count: pendingCount },
    { status: "inprogress", count: inProgressCount },
    { status: "done", count: completedCount },
    { status: "canceled", count: canceledCount },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#181818] via-[#2B1016] to-[#50101F] p-7 text-white shadow-lg sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-300/20 bg-red-400/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-red-200">
            <span className="h-2 w-2 rounded-full bg-red-400" />
            Donor Dashboard
          </div>

          <h1 className="text-2xl font-extrabold sm:text-4xl">
            Welcome back, {user?.name || "Donor"}!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
            Your generosity can save lives. Keep track of your blood donation
            requests and help someone get a second chance at life.
          </p>

          <Link
            href="/dashboard/create-donation-request"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:-translate-y-0.5 hover:bg-[#A30D25]"
          >
            <span className="text-lg">+</span>
            Create Donation Request
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-32 right-24 h-72 w-72 rounded-full border-[35px] border-red-400/10" />
        <div className="pointer-events-none absolute right-12 top-12 hidden text-8xl font-bold text-white/5 lg:block">
          ♥
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 sm:text-2xl">
              Donation Overview
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              A quick summary of your blood donation activities.
            </p>
          </div>

          <span className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-[#C8102E]">
            Your Activity
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {summaryCards.map((card) => (
            <div
              key={card.title}
              className={`rounded-2xl border border-gray-100 border-t-4 ${card.borderStyle} bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md`}
            >
              <div className="flex items-center justify-between gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-bold ${card.iconStyle}`}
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

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900">
                  Recent Donation Requests
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Your latest requests and their current status.
                </p>
              </div>

              <Link
                href="/dashboard/my-donation-requests"
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-bold text-[#C8102E] transition hover:bg-red-50"
              >
                View All <span>→</span>
              </Link>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-gray-100">
              {loading ? (
                <div className="flex min-h-52 items-center justify-center">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
                </div>
              ) : recentRequests.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {recentRequests.map((request, index) => {
                    const id = getRequestId(request);

                    return (
                      <div
                        key={id || index}
                        className="flex flex-col gap-4 p-4 transition hover:bg-gray-50/70 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-lg font-bold text-[#C8102E]">
                            ♥
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-bold text-gray-900">
                              {request.recipientName || "Unknown Recipient"}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {request.hospitalName || "Hospital not specified"}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {request.recipientUpazila || "—"},{" "}
                              {request.recipientDistrict || "—"}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {formatDate(request.donationDate)}
                              {request.donationTime
                                ? ` • ${request.donationTime}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                          <span className="rounded-lg bg-red-50 px-3 py-2 text-sm font-extrabold text-[#C8102E]">
                            {request.recipientBloodGroup ||
                              request.bloodGroup ||
                              "—"}
                          </span>

                          <StatusBadge status={request.status} />

                          <Link
                            href={`/dashboard/edit-donation-request/${id}`}
                            className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-700 transition hover:border-[#C8102E] hover:bg-red-50 hover:text-[#C8102E]"
                          >
                            View
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="px-5 py-14 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl text-[#C8102E]">
                    ♡
                  </div>

                  <h3 className="mt-4 font-bold text-gray-900">
                    No Donation Requests Yet
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                    You have not created any donation requests yet. Create your
                    first request to get started.
                  </p>

                  <Link
                    href="/dashboard/create-donation-request"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
                  >
                    + Create Request
                  </Link>
                </div>
              )}
            </div>

            {!loading && requests.length > 3 && (
              <p className="mt-3 text-center text-xs text-gray-400">
                Showing 3 of {requests.length} donation requests.
              </p>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="border-b border-gray-100 bg-gradient-to-r from-white to-red-50/60 px-5 py-5 sm:px-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#C8102E]" />
                    <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E]">
                      Performance Overview
                    </span>
                  </div>

                  <h2 className="mt-2 text-xl font-extrabold text-gray-900 sm:text-2xl">
                    Request Analytics
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Your donation request status at a glance.
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-[#C8102E] shadow-sm ring-1 ring-red-100">
                  ▤
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex h-64 items-center justify-center text-sm text-gray-400">
                Loading analytics...
              </div>
            ) : (
              <div className="grid items-center gap-8 p-5 sm:p-7 md:grid-cols-2">
                <div className="flex flex-col items-center justify-center">
                  <div
                    className="relative flex h-52 w-52 items-center justify-center rounded-full shadow-lg shadow-gray-200/60"
                    style={{
                      background: donutBackground,
                    }}
                  >
                    <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-white shadow-inner">
                      <span className="text-5xl font-extrabold tracking-tight text-gray-900">
                        {totalStatusRequests}
                      </span>
                      <span className="mt-1 text-xs font-semibold text-gray-500">
                        Total Requests
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 rounded-full bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-500">
                    {totalStatusRequests > 0
                      ? "Your request activity"
                      : "No request activity yet"}
                  </div>
                </div>

                <div className="space-y-5">
                  {analyticsItems.map((item) => {
                    const percentage =
                      totalStatusRequests > 0
                        ? (item.count / totalStatusRequests) * 100
                        : 0;

                    return (
                      <div key={item.status}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{
                                backgroundColor: statusColors[item.status],
                              }}
                            />

                            <span className="text-sm font-semibold text-gray-700">
                              {statusLabels[item.status]}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-400">
                              {Math.round(percentage)}%
                            </span>

                            <span className="min-w-6 text-right text-sm font-extrabold text-gray-900">
                              {item.count}
                            </span>
                          </div>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: statusColors[item.status],
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 border-t border-gray-100 bg-gray-50/70 sm:grid-cols-4">
              {[
                {
                  label: "Pending",
                  value: pendingCount,
                  color: "text-amber-600",
                },
                {
                  label: "In Progress",
                  value: inProgressCount,
                  color: "text-blue-600",
                },
                {
                  label: "Completed",
                  value: completedCount,
                  color: "text-green-600",
                },
                {
                  label: "Canceled",
                  value: canceledCount,
                  color: "text-gray-500",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border-b border-r border-gray-100 px-3 py-4 text-center last:border-r-0 sm:border-b-0"
                >
                  <p className={`text-xl font-extrabold ${item.color}`}>
                    {loading ? "—" : item.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-gray-500">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-xl font-extrabold text-gray-900">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Quickly access your dashboard activities.
            </p>

            <div className="mt-5 space-y-3">
              {quickActions.map((action) => (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group flex items-center gap-3 rounded-xl border border-gray-100 p-3 transition hover:border-red-100 hover:bg-red-50/50"
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${action.style}`}
                  >
                    {action.icon}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-gray-900 transition group-hover:text-[#C8102E]">
                      {action.title}
                    </span>

                    <span className="mt-1 block text-xs text-gray-500">
                      {action.description}
                    </span>
                  </span>

                  <span className="text-lg text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#C8102E]">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}