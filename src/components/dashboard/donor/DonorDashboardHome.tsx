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
    pending:
      "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20",
    inprogress:
      "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20",
    done:
      "bg-green-50 text-green-700 ring-green-200 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20",
    canceled:
      "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-500/10 dark:text-gray-400 dark:ring-gray-500/20",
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

const surfaceClass =
  "rounded-2xl border border-gray-100 bg-white shadow-sm transition-colors duration-300 dark:border-white/10 dark:bg-[#222222]";

const primaryTextClass = "text-gray-900 dark:text-white";
const secondaryTextClass = "text-gray-500 dark:text-gray-400";
const mutedTextClass = "text-gray-400 dark:text-gray-500";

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
      return "#444444";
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
      iconStyle:
        "bg-red-50 text-[#C8102E] dark:bg-red-500/10 dark:text-red-400",
      borderStyle: "border-t-[#C8102E]",
    },
    {
      title: "Pending",
      value: pendingCount,
      description: "Waiting for a donor",
      icon: "◷",
      iconStyle:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
      borderStyle: "border-t-amber-400",
    },
    {
      title: "In Progress",
      value: inProgressCount,
      description: "Donation in progress",
      icon: "♥",
      iconStyle:
        "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
      borderStyle: "border-t-blue-500",
    },
    {
      title: "Completed",
      value: completedCount,
      description: "Successfully completed",
      icon: "✓",
      iconStyle:
        "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
      borderStyle: "border-t-green-500",
    },
    {
      title: "Canceled",
      value: canceledCount,
      description: "Canceled requests",
      icon: "×",
      iconStyle:
        "bg-gray-100 text-gray-600 dark:bg-gray-500/10 dark:text-gray-400",
      borderStyle: "border-t-gray-400",
    },
  ];

  const quickActions = [
    {
      title: "Create Request",
      description: "Request blood for someone",
      href: "/dashboard/create-donation-request",
      icon: "+",
      style:
        "bg-red-50 text-[#C8102E] dark:bg-red-500/10 dark:text-red-400",
    },
    {
      title: "My Donation Requests",
      description: "View and manage your requests",
      href: "/dashboard/my-donation-requests",
      icon: "▤",
      style:
        "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    },
    {
      title: "My Donation History",
      description: "View your donation history",
      href: "/dashboard/my-donation-history",
      icon: "♥",
      style:
        "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
    },
    {
      title: "My Profile",
      description: "Manage your personal information",
      href: "/dashboard/profile",
      icon: "◎",
      style:
        "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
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
      <section className="relative isolate overflow-hidden rounded-3xl border border-red-100 bg-gradient-to-br from-[#FFF5F5] via-white to-[#FFE5E8] p-7 shadow-sm dark:border-red-500/20 dark:bg-gradient-to-br dark:from-[#29191D] dark:via-[#1D1D1D] dark:to-[#35151D] sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[45px] border-red-200/40 dark:border-red-400/10" />

        <div className="pointer-events-none absolute -bottom-36 right-28 h-80 w-80 rounded-full bg-red-200/30 blur-3xl dark:bg-red-600/10" />

        <div className="pointer-events-none absolute right-12 top-12 h-3 w-3 rounded-full bg-red-400/70" />

        <div className="pointer-events-none absolute right-36 top-32 h-2 w-2 rounded-full bg-red-300 dark:bg-red-400/60" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#C8102E] shadow-sm dark:border-red-400/20 dark:bg-white/5 dark:text-red-300">
            <span className="h-2 w-2 rounded-full bg-[#C8102E] dark:bg-red-400" />
            Donor Dashboard
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-gray-950 dark:text-white sm:text-4xl lg:text-5xl">
            Welcome back,{" "}
            <span className="text-[#C8102E] dark:text-red-400">
              {user?.name || "Donor"}
            </span>
            !
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-600 dark:text-gray-300 sm:text-base">
            Your generosity can save lives. Keep track of your blood donation
            requests and help someone get a second chance at life.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard/create-donation-request"
              className="inline-flex items-center justify-center rounded-xl bg-[#C8102E] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-900/10 transition hover:-translate-y-0.5 hover:bg-[#A30D25] hover:shadow-red-900/20"
            >
              <span className="mr-2 text-lg">+</span>
              Create Donation Request
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-8 right-10 hidden h-32 w-32 items-center justify-center rounded-full border border-red-200/60 bg-white/30 text-5xl text-red-300/70 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03] dark:text-red-400/30 lg:flex">
          ♥
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className={`text-xl font-extrabold sm:text-2xl ${primaryTextClass}`}>
              Donation Overview
            </h2>

            <p className={`mt-1 text-sm ${secondaryTextClass}`}>
              A quick summary of your blood donation activities.
            </p>
          </div>

          <span className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
            Your Activity
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {summaryCards.map((card) => (
            <div
              key={card.title}
              className={`${surfaceClass} border-t-4 ${card.borderStyle} p-5 transition duration-300 hover:-translate-y-1 hover:shadow-md`}
            >
              <div className="flex items-center justify-between gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl font-bold ${card.iconStyle}`}
                >
                  {card.icon}
                </div>

                <p className={`text-3xl font-extrabold ${primaryTextClass}`}>
                  {loading ? "—" : card.value}
                </p>
              </div>

              <h3 className={`mt-5 text-sm font-bold ${primaryTextClass}`}>
                {card.title}
              </h3>

              <p className={`mt-1 text-xs ${secondaryTextClass}`}>
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className={`${surfaceClass} p-5 sm:p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className={`text-xl font-extrabold ${primaryTextClass}`}>
                  Recent Donation Requests
                </h2>

                <p className={`mt-1 text-sm ${secondaryTextClass}`}>
                  Your latest requests and their current status.
                </p>
              </div>

              <Link
                href="/dashboard/my-donation-requests"
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-bold text-[#C8102E] transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                View All <span>→</span>
              </Link>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-gray-100 dark:border-white/10">
              {loading ? (
                <div className="flex min-h-52 items-center justify-center">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
                </div>
              ) : recentRequests.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-white/10">
                  {recentRequests.map((request, index) => {
                    const id = getRequestId(request);

                    return (
                      <div
                        key={id || index}
                        className="flex flex-col gap-4 p-4 transition hover:bg-gray-50/70 dark:hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-lg font-bold text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
                            ♥
                          </div>

                          <div className="min-w-0">
                            <p className={`truncate font-bold ${primaryTextClass}`}>
                              {request.recipientName || "Unknown Recipient"}
                            </p>

                            <p className={`mt-1 text-xs ${secondaryTextClass}`}>
                              {request.hospitalName || "Hospital not specified"}
                            </p>

                            <p className={`mt-1 text-xs ${mutedTextClass}`}>
                              {request.recipientUpazila || "—"},{" "}
                              {request.recipientDistrict || "—"}
                            </p>

                            <p className={`mt-1 text-xs ${mutedTextClass}`}>
                              {formatDate(request.donationDate)}
                              {request.donationTime
                                ? ` • ${request.donationTime}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                          <span className="rounded-lg bg-red-50 px-3 py-2 text-sm font-extrabold text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
                            {request.recipientBloodGroup ||
                              request.bloodGroup ||
                              "—"}
                          </span>

                          <StatusBadge status={request.status} />

                          <Link
                            href={`/dashboard/edit-donation-request/${id}`}
                            className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-700 transition hover:border-[#C8102E] hover:bg-red-50 hover:text-[#C8102E] dark:border-white/10 dark:text-gray-300 dark:hover:border-red-500/40 dark:hover:bg-red-500/10 dark:hover:text-red-400"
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
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
                    ♡
                  </div>

                  <h3 className={`mt-4 font-bold ${primaryTextClass}`}>
                    No Donation Requests Yet
                  </h3>

                  <p className={`mx-auto mt-2 max-w-sm text-sm leading-6 ${secondaryTextClass}`}>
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
              <p className={`mt-3 text-center text-xs ${mutedTextClass}`}>
                Showing 3 of {requests.length} donation requests.
              </p>
            )}
          </div>

          <div className={`${surfaceClass} overflow-hidden`}>
            <div className="border-b border-gray-100 bg-gradient-to-r from-white to-red-50/60 px-5 py-5 dark:border-white/10 dark:from-[#222222] dark:to-[#29191D] sm:px-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#C8102E] dark:bg-red-400" />

                    <span className="text-xs font-bold uppercase tracking-widest text-[#C8102E] dark:text-red-400">
                      Performance Overview
                    </span>
                  </div>

                  <h2 className={`mt-2 text-xl font-extrabold sm:text-2xl ${primaryTextClass}`}>
                    Request Analytics
                  </h2>

                  <p className={`mt-1 text-sm ${secondaryTextClass}`}>
                    Your donation request status at a glance.
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-[#C8102E] shadow-sm ring-1 ring-red-100 dark:bg-[#292929] dark:text-red-400 dark:ring-white/10">
                  ▤
                </div>
              </div>
            </div>

            {loading ? (
              <div className={`flex h-64 items-center justify-center text-sm ${mutedTextClass}`}>
                Loading analytics...
              </div>
            ) : (
              <div className="grid items-center gap-8 p-5 sm:p-7 md:grid-cols-2">
                <div className="flex flex-col items-center justify-center">
                  <div
                    className="relative flex h-52 w-52 items-center justify-center rounded-full shadow-lg shadow-gray-200/60 dark:shadow-black/20"
                    style={{
                      background: donutBackground,
                    }}
                  >
                    <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-white shadow-inner dark:bg-[#222222]">
                      <span className={`text-5xl font-extrabold tracking-tight ${primaryTextClass}`}>
                        {totalStatusRequests}
                      </span>

                      <span className={`mt-1 text-xs font-semibold ${secondaryTextClass}`}>
                        Total Requests
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 rounded-full bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-500 dark:bg-white/5 dark:text-gray-400">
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

                            <span className={`text-sm font-semibold ${primaryTextClass}`}>
                              {statusLabels[item.status]}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-medium ${mutedTextClass}`}>
                              {Math.round(percentage)}%
                            </span>

                            <span className={`min-w-6 text-right text-sm font-extrabold ${primaryTextClass}`}>
                              {item.count}
                            </span>
                          </div>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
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

            <div className="grid grid-cols-2 border-t border-gray-100 bg-gray-50/70 dark:border-white/10 dark:bg-[#1D1D1D] sm:grid-cols-4">
              {[
                {
                  label: "Pending",
                  value: pendingCount,
                  color: "text-amber-600 dark:text-amber-400",
                },
                {
                  label: "In Progress",
                  value: inProgressCount,
                  color: "text-blue-600 dark:text-blue-400",
                },
                {
                  label: "Completed",
                  value: completedCount,
                  color: "text-green-600 dark:text-green-400",
                },
                {
                  label: "Canceled",
                  value: canceledCount,
                  color: "text-gray-500 dark:text-gray-400",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border-b border-r border-gray-100 px-3 py-4 text-center last:border-r-0 dark:border-white/10 sm:border-b-0"
                >
                  <p className={`text-xl font-extrabold ${item.color}`}>
                    {loading ? "—" : item.value}
                  </p>

                  <p className={`mt-1 text-xs font-medium ${secondaryTextClass}`}>
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className={`${surfaceClass} p-5 sm:p-6`}>
            <h2 className={`text-xl font-extrabold ${primaryTextClass}`}>
              Quick Actions
            </h2>

            <p className={`mt-1 text-sm ${secondaryTextClass}`}>
              Quickly access your dashboard activities.
            </p>

            <div className="mt-5 space-y-3">
              {quickActions.map((action) => (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group flex items-center gap-3 rounded-xl border border-gray-100 p-3 transition hover:border-red-100 hover:bg-red-50/50 dark:border-white/10 dark:hover:border-red-500/30 dark:hover:bg-red-500/5"
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${action.style}`}
                  >
                    {action.icon}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-gray-900 transition group-hover:text-[#C8102E] dark:text-white dark:group-hover:text-red-400">
                      {action.title}
                    </span>

                    <span className={`mt-1 block text-xs ${secondaryTextClass}`}>
                      {action.description}
                    </span>
                  </span>

                  <span className="text-lg text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#C8102E] dark:text-gray-500 dark:group-hover:text-red-400">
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