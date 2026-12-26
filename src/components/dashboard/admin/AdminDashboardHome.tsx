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

type DailyRequest = {
  date: string;
  total: number;
};

type WeeklyRequest = {
  week: string;
  total: number;
};

type MonthlyRequest = {
  month: string;
  total: number;
};

type ChartPeriod = "daily" | "weekly" | "monthly";

type ChartsResponse = {
  success: boolean;
  charts: {
    donationStatus: DonationStatus[];
    dailyRequests: DailyRequest[];
    weeklyRequests: WeeklyRequest[];
    monthlyRequests: MonthlyRequest[];
  };
};

type ChartItem = {
  label: string;
  total: number;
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
  const [dailyRequests, setDailyRequests] = useState<DailyRequest[]>([]);
  const [weeklyRequests, setWeeklyRequests] = useState<WeeklyRequest[]>([]);
  const [monthlyRequests, setMonthlyRequests] = useState<MonthlyRequest[]>([]);
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>("monthly");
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
        setDailyRequests(chartsResult.charts.dailyRequests);
        setWeeklyRequests(chartsResult.charts.weeklyRequests);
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
      color:
        "bg-red-50 text-[#C8102E] dark:bg-red-500/10 dark:text-red-400",
    },
    {
      title: "Total Funding",
      value: stats?.totalFunding,
      icon: "$",
      description: "Total collected funds",
      color:
        "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
      currency: true,
    },
    {
      title: "Donation Requests",
      value: stats?.totalRequests,
      icon: "▤",
      description: "Total blood donation requests",
      color:
        "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    },
  ];

  const totalStatusRequests = donationStatus.reduce(
    (total, item) => total + item.count,
    0
  );

  const chartData: ChartItem[] =
    chartPeriod === "daily"
      ? dailyRequests.map((item) => ({
          label: formatDate(item.date),
          total: item.total,
        }))
      : chartPeriod === "weekly"
        ? weeklyRequests.map((item) => ({
            label: formatDate(item.week),
            total: item.total,
          }))
        : monthlyRequests.map((item) => ({
            label: formatMonth(item.month),
            total: item.total,
          }));

  const maxRequests = Math.max(
    ...chartData.map((item) => item.total),
    1
  );

  const chartInformation = {
    daily: {
      title: "Daily Donation Requests",
      description: "Donation requests created during the last seven days.",
    },
    weekly: {
      title: "Weekly Donation Requests",
      description: "Donation requests created during the last eight weeks.",
    },
    monthly: {
      title: "Monthly Donation Requests",
      description: "Donation requests created during the last six months.",
    },
  };

  function formatDate(dateString: string) {
    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(
      Date.UTC(year, month - 1, day)
    ).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      timeZone: "UTC",
    });
  }

  function formatMonth(month: string) {
    const [year, monthNumber] = month.split("-").map(Number);

    return new Date(
      Date.UTC(year, monthNumber - 1, 1)
    ).toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    });
  }

  const donutBackground = (() => {
    if (totalStatusRequests === 0) {
      return "#6B7280";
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

  const surfaceClass =
    "rounded-2xl border border-gray-200/80 bg-white shadow-sm transition-colors dark:border-white/10 dark:bg-[#222222]";

  const headingClass =
    "font-extrabold tracking-tight text-gray-900 dark:text-white";

  const descriptionClass = "text-gray-500 dark:text-gray-400";

  const periodButtonClass = (period: ChartPeriod) =>
    `rounded-lg px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
      chartPeriod === period
        ? "bg-[#C8102E] text-white shadow-sm"
        : "text-gray-600 hover:bg-red-50 hover:text-[#C8102E] dark:text-gray-300 dark:hover:bg-red-500/10 dark:hover:text-red-400"
    }`;

  return (
    <div className="mx-auto max-w-7xl space-y-8 text-gray-900 dark:text-gray-100">
      <section className="relative isolate overflow-hidden rounded-3xl border border-red-100 bg-gradient-to-br from-[#FFF5F5] via-white to-[#FFE5E8] p-7 shadow-sm dark:border-red-500/20 dark:bg-gradient-to-br dark:from-[#29191D] dark:via-[#1D1D1D] dark:to-[#35151D] sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[45px] border-red-200/40 dark:border-red-400/10" />
        <div className="pointer-events-none absolute -bottom-36 right-28 h-80 w-80 rounded-full bg-red-200/30 blur-3xl dark:bg-red-600/10" />
        <div className="pointer-events-none absolute right-12 top-12 h-3 w-3 rounded-full bg-red-400/70" />
        <div className="pointer-events-none absolute right-36 top-32 h-2 w-2 rounded-full bg-red-300 dark:bg-red-400/60" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#C8102E] shadow-sm dark:border-red-400/20 dark:bg-white/5 dark:text-red-300">
            <span className="h-2 w-2 rounded-full bg-[#C8102E] dark:bg-red-400" />
            Admin Control Center
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-gray-950 dark:text-white sm:text-4xl lg:text-5xl">
            Welcome back,{" "}
            <span className="text-[#C8102E] dark:text-red-400">
              {user?.name || "Administrator"}
            </span>
            !
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-600 dark:text-gray-300 sm:text-base">
            Manage your LifeDrop community, monitor donation activities, and
            help keep the blood donation network running smoothly.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard/all-users"
              className="inline-flex items-center justify-center rounded-xl bg-[#C8102E] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-900/10 transition hover:-translate-y-0.5 hover:bg-[#A30D25] hover:shadow-red-900/20"
            >
              Manage Users <span className="ml-2">→</span>
            </Link>

            <Link
              href="/dashboard/all-blood-donation-request"
              className="inline-flex items-center justify-center rounded-xl border border-red-200 bg-white/80 px-6 py-3.5 text-sm font-bold text-gray-800 transition hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
            >
              View Donation Requests <span className="ml-2">→</span>
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-8 right-10 hidden h-32 w-32 items-center justify-center rounded-full border border-red-200/60 bg-white/30 text-5xl text-red-300/70 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03] dark:text-red-400/30 lg:flex">
          ♥
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className={`text-xl ${headingClass}`}>Platform Overview</h2>
          <p className={`mt-1 text-sm ${descriptionClass}`}>
            A quick overview of your LifeDrop platform.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.title}
              className={`${surfaceClass} p-6 hover:-translate-y-1 hover:shadow-md`}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                    {card.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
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
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold ${card.color}`}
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
          <h2 className={`text-xl ${headingClass}`}>Donation Analytics</h2>
          <p className={`mt-1 text-sm ${descriptionClass}`}>
            Visual insights into donation activities across LifeDrop.
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className={`${surfaceClass} p-6`}>
            <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
              Donation Status
            </h3>

            <p className={`mt-1 text-sm ${descriptionClass}`}>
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
                  <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white dark:bg-[#222222]">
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

          <div className={`${surfaceClass} p-6`}>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
                  {chartInformation[chartPeriod].title}
                </h3>

                <p className={`mt-1 text-sm ${descriptionClass}`}>
                  {chartInformation[chartPeriod].description}
                </p>
              </div>

              <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1 dark:border-white/10 dark:bg-white/[0.03]">
                <button
                  type="button"
                  onClick={() => setChartPeriod("daily")}
                  className={periodButtonClass("daily")}
                  aria-pressed={chartPeriod === "daily"}
                >
                  Daily
                </button>

                <button
                  type="button"
                  onClick={() => setChartPeriod("weekly")}
                  className={periodButtonClass("weekly")}
                  aria-pressed={chartPeriod === "weekly"}
                >
                  Weekly
                </button>

                <button
                  type="button"
                  onClick={() => setChartPeriod("monthly")}
                  className={periodButtonClass("monthly")}
                  aria-pressed={chartPeriod === "monthly"}
                >
                  Monthly
                </button>
              </div>
            </div>

            {chartsLoading ? (
              <div className="flex h-64 items-center justify-center text-sm text-gray-400">
                Loading chart...
              </div>
            ) : (
              <div className="mt-8 flex h-64 items-end justify-between gap-2 border-b border-gray-100 px-1 dark:border-white/10 sm:gap-3">
                {chartData.map((item, index) => (
                  <div
                    key={`${chartPeriod}-${item.label}-${index}`}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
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
                                  (item.total / maxRequests) * 100,
                                  5
                                )
                          }%`,
                        }}
                        title={`${item.total} requests`}
                      />
                    </div>

                    <span className="whitespace-nowrap text-[10px] font-medium text-gray-500 dark:text-gray-400 sm:text-xs">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {!chartsLoading && chartData.every((item) => item.total === 0) && (
              <p className="mt-4 text-center text-xs text-gray-400">
                No donation requests available for this period.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className={`${surfaceClass} p-6`}>
        <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
          Administration Shortcuts
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/all-users"
            className="rounded-xl border border-gray-200 bg-gray-50/70 p-5 transition hover:border-red-200 hover:bg-red-50/70 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-red-400/30 dark:hover:bg-red-500/5"
          >
            <h3 className="font-bold text-gray-900 dark:text-white">
              User Management
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
              Manage users, update roles, and control account status.
            </p>
            <span className="mt-4 inline-block text-sm font-bold text-[#C8102E] dark:text-red-400">
              Manage Users →
            </span>
          </Link>

          <Link
            href="/dashboard/all-blood-donation-request"
            className="rounded-xl border border-gray-200 bg-gray-50/70 p-5 transition hover:border-red-200 hover:bg-red-50/70 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-red-400/30 dark:hover:bg-red-500/5"
          >
            <h3 className="font-bold text-gray-900 dark:text-white">
              Donation Management
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
              Review and manage blood donation requests across the platform.
            </p>
            <span className="mt-4 inline-block text-sm font-bold text-[#C8102E] dark:text-red-400">
              View Requests →
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}