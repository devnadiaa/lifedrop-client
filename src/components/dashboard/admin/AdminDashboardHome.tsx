"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type UserWithRole = {
  name?: string;
};

type DashboardStats = {
  totalDonors: number;
  totalFunding: number;
  totalRequests: number;
};

type StatsResponse = {
  success: boolean;
  stats: DashboardStats;
};

type DonationStatus = {
  status: string;
  count: number;
};

type MonthlyRequest = {
  month: string;
  total: number;
};

type ChartsResponse = {
  success: boolean;
  charts: {
    donationStatus: DonationStatus[];
    monthlyRequests: MonthlyRequest[];
  };
};

const statusColors: Record<string, string> = {
  pending: "#F59E0B",
  inprogress: "#3B82F6",
  done: "#16A34A",
  canceled: "#EF4444",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Completed",
  canceled: "Canceled",
};

export default function AdminDashboardHome() {
  const { data: session } = authClient.useSession();
  const user = session?.user as UserWithRole | undefined;

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [donationStatus, setDonationStatus] = useState<DonationStatus[]>([]);
  const [monthlyRequests, setMonthlyRequests] = useState<MonthlyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartsLoading, setChartsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication required.");
        }

        const [statsResult, chartsResult] = await Promise.all([
          apiRequest<StatsResponse>("/api/admin/stats", {
            token,
            cache: "no-store",
          }),
          apiRequest<ChartsResponse>("/api/admin/charts", {
            token,
            cache: "no-store",
          }),
        ]);

        setStats(statsResult.stats);
        setDonationStatus(chartsResult.charts.donationStatus);
        setMonthlyRequests(chartsResult.charts.monthlyRequests);
      } catch {
        toast.error("Could not load dashboard information.");
      } finally {
        setLoading(false);
        setChartsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const cards = [
    {
      title: "Total Donors",
      value: stats?.totalDonors,
      icon: "♥",
      description: "Registered blood donors",
      color: "bg-red-50 text-[#C8102E] dark:bg-red-950 dark:text-red-400",
    },
    {
      title: "Total Funding",
      value: stats?.totalFunding,
      icon: "$",
      description: "Total collected funds",
      color: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400",
      currency: true,
    },
    {
      title: "Donation Requests",
      value: stats?.totalRequests,
      icon: "▤",
      description: "Total blood donation requests",
      color: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
    },
  ];

  const totalStatusRequests = donationStatus.reduce(
    (total, item) => total + item.count,
    0
  );

  const maxMonthlyRequests = Math.max(
    ...monthlyRequests.map((item) => item.total),
    1
  );

  const formatMonth = (month: string) => {
    const [year, monthNumber] = month.split("-").map(Number);

    return new Date(year, monthNumber - 1).toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit",
    });
  };

  const donutBackground = (() => {
    if (totalStatusRequests === 0) {
      return "#E5E7EB";
    }

    let currentPercentage = 0;

    const segments = donationStatus
      .filter((item) => item.count > 0)
      .map((item) => {
        const percentage = (item.count / totalStatusRequests) * 100;
        const start = currentPercentage;
        currentPercentage += percentage;

        return `${statusColors[item.status] || "#9CA3AF"} ${start}% ${currentPercentage}%`;
      });

    return `conic-gradient(${segments.join(", ")})`;
  })();

  return (
    <div className="mx-auto max-w-7xl space-y-8 text-[#252525] dark:text-gray-100">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#181818] to-[#3A1119] p-7 text-white shadow-lg sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-red-300">
            Admin Dashboard
          </p>

          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Welcome back, {user?.name || "Administrator"}!
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-300 sm:text-base">
            Manage your LifeDrop community, monitor donation activities, and
            help keep the blood donation network running smoothly.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard/all-users"
              className="inline-flex items-center rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
            >
              Manage Users
            </Link>

            <Link
              href="/dashboard/all-blood-donation-request"
              className="inline-flex items-center rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              View Donation Requests
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full border-[35px] border-red-400/10" />
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">
            Platform Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            A quick overview of your LifeDrop platform.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-gray-700 dark:bg-[#252525]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                    {card.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-extrabold text-gray-900 dark:text-white">
                    {loading
                      ? "..."
                      : card.value === undefined
                        ? "—"
                        : card.currency
                          ? `$${Number(card.value).toLocaleString()}`
                          : Number(card.value).toLocaleString()}
                  </h3>
                </div>

                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-bold ${card.color}`}
                >
                  {card.icon}
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">
            Donation Analytics
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Visual insights into donation activities across LifeDrop.
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-[#252525]">
            <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
              Donation Status
            </h3>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Overview of all donation request statuses.
            </p>

            {chartsLoading ? (
              <div className="flex h-72 items-center justify-center text-sm text-gray-400">
                Loading chart...
              </div>
            ) : (
              <div className="flex flex-col items-center gap-8 py-8 sm:flex-row sm:justify-around">
                <div
                  className="relative flex h-52 w-52 shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: donutBackground,
                  }}
                >
                  <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white dark:bg-[#252525]">
                    <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                      {totalStatusRequests}
                    </span>
                    <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Total Requests
                    </span>
                  </div>
                </div>

                <div className="w-full space-y-4 sm:w-auto">
                  {donationStatus.map((item) => (
                    <div
                      key={item.status}
                      className="flex items-center justify-between gap-6"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{
                            backgroundColor:
                              statusColors[item.status] || "#9CA3AF",
                          }}
                        />

                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                          {statusLabels[item.status] || item.status}
                        </span>
                      </div>

                      <span className="text-sm font-bold text-gray-900 dark:text-white">
                        {item.count}
                      </span>
                    </div>
                  ))}

                  {totalStatusRequests === 0 && (
                    <p className="text-sm text-gray-400">
                      No donation requests available yet.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-[#252525]">
            <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
              Monthly Donation Requests
            </h3>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Donation requests created during the last six months.
            </p>

            {chartsLoading ? (
              <div className="flex h-72 items-center justify-center text-sm text-gray-400">
                Loading chart...
              </div>
            ) : (
              <div className="mt-8 flex h-64 items-end justify-between gap-3 border-b border-gray-100 px-1 dark:border-gray-700">
                {monthlyRequests.map((item) => (
                  <div
                    key={item.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                  >
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                      {item.total}
                    </span>

                    <div className="flex h-[75%] w-full items-end justify-center">
                      <div
                        className="w-full max-w-12 rounded-t-lg bg-[#C8102E] transition-all duration-500 hover:bg-[#A30D25]"
                        style={{
                          height: `${
                            item.total === 0
                              ? 0
                              : Math.max(
                                  (item.total / maxMonthlyRequests) * 100,
                                  5
                                )
                          }%`,
                        }}
                        title={`${item.total} requests`}
                      />
                    </div>

                    <span className="whitespace-nowrap text-[10px] font-medium text-gray-500 dark:text-gray-400 sm:text-xs">
                      {formatMonth(item.month)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-[#252525]">
        <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
          Administration Shortcuts
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/all-users"
            className="rounded-xl border border-gray-100 p-5 transition hover:border-red-200 hover:bg-red-50/50 dark:border-gray-700 dark:hover:bg-red-950/20"
          >
            <h3 className="font-bold text-gray-900 dark:text-white">
              User Management
            </h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Manage users, update roles, and control account status.
            </p>
            <span className="mt-4 inline-block text-sm font-bold text-[#C8102E]">
              Manage Users →
            </span>
          </Link>

          <Link
            href="/dashboard/all-blood-donation-request"
            className="rounded-xl border border-gray-100 p-5 transition hover:border-red-200 hover:bg-red-50/50 dark:border-gray-700 dark:hover:bg-red-950/20"
          >
            <h3 className="font-bold text-gray-900 dark:text-white">
              Donation Management
            </h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Review and manage blood donation requests across the platform.
            </p>
            <span className="mt-4 inline-block text-sm font-bold text-[#C8102E]">
              View Requests →
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}