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

const initialStats: DashboardStats = {
  totalDonors: 0,
  totalFunding: 0,
  totalRequests: 0,
};

export default function VolunteerDashboardHome() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as UserWithRole | undefined;

  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isPending || !session?.user) return;

    const loadStats = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication required.");
        }

        const result = await apiRequest<StatsResponse>(
          "/api/admin/volunteer-stats",
          {
            token,
            cache: "no-store",
          }
        );

        setStats(result.stats);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [isPending, session]);

  const statCards = [
    {
      title: "Total Donors",
      value: stats.totalDonors,
      icon: "♥",
      description: "Registered blood donors",
      iconStyle: "bg-red-50 text-[#C8102E]",
    },
    {
      title: "Total Funding",
      value: `$${stats.totalFunding.toLocaleString()}`,
      icon: "$",
      description: "Total received funding",
      iconStyle: "bg-green-50 text-green-700",
    },
    {
      title: "Total Requests",
      value: stats.totalRequests,
      icon: "▤",
      description: "Blood donation requests",
      iconStyle: "bg-blue-50 text-blue-700",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#181818] to-[#3A1119] p-7 text-white shadow-lg sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-red-300">
            Volunteer Dashboard
          </p>

          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Welcome back, {user?.name || "Volunteer"}!
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-300 sm:text-base">
            Thank you for being part of LifeDrop. Your time and dedication
            help connect blood donors with people who need life-saving
            support.
          </p>

          <div className="mt-6">
            <Link
              href="/dashboard/all-blood-donation-request"
              className="inline-flex items-center rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
            >
              Manage Donation Requests →
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full border-[35px] border-white/5" />

        <div className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full border-[35px] border-red-400/10" />
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-gray-900">
            Platform Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Overview of LifeDrop donation activities
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-500">
                    {card.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-extrabold text-gray-900">
                    {loading ? "..." : card.value}
                  </h3>
                </div>

                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl font-extrabold ${card.iconStyle}`}
                >
                  {card.icon}
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-400">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-gray-900">
            Your Volunteer Workspace
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Everything you need to support blood donation activities
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Link
            href="/dashboard/all-blood-donation-request"
            className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-red-200 hover:shadow-md"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-[#C8102E] transition group-hover:bg-[#C8102E] group-hover:text-white">
              ♡
            </div>

            <h3 className="mt-5 text-lg font-extrabold text-gray-900">
              Donation Requests
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              View all blood donation requests, review their details, and
              update donation statuses.
            </p>

            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#C8102E]">
              View Requests →
            </span>
          </Link>

          <Link
            href="/dashboard/profile"
            className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-red-200 hover:shadow-md"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl font-bold text-blue-700 transition group-hover:bg-blue-700 group-hover:text-white">
              ◉
            </div>

            <h3 className="mt-5 text-lg font-extrabold text-gray-900">
              My Profile
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              View and update your personal information and account details.
            </p>

            <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#C8102E]">
              View Profile →
            </span>
          </Link>
        </div>
      </section>

      <section className="relative overflow-hidden rounded-2xl border border-red-100 bg-red-50/70 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full border-[20px] border-red-100/60" />

        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-2xl text-[#C8102E] shadow-sm">
            ♥
          </div>

          <div>
            <h2 className="font-extrabold text-gray-900">
              Every Contribution Matters
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Your support makes it easier for donors and recipients to connect.
              Keep making a difference with LifeDrop.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}