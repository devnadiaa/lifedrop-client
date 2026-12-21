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

export default function AdminDashboardHome() {
  const { data: session } = authClient.useSession();
  const user = session?.user as UserWithRole | undefined;

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication required.");
        }

        const result = await apiRequest<StatsResponse>(
          "/api/admin/stats",
          {
            token,
            cache: "no-store",
          }
        );

        setStats(result.stats);
      } catch {
        toast.error("Could not load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    {
      title: "Total Donors",
      value: stats?.totalDonors,
      icon: "♥",
      description: "Registered blood donors",
      color: "bg-red-50 text-[#C8102E]",
    },
    {
      title: "Total Funding",
      value: stats?.totalFunding,
      icon: "$",
      description: "Total collected funds",
      color: "bg-green-50 text-green-700",
      currency: true,
    },
    {
      title: "Donation Requests",
      value: stats?.totalRequests,
      icon: "▤",
      description: "Total blood donation requests",
      color: "bg-blue-50 text-blue-700",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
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
          <h2 className="text-xl font-extrabold text-gray-900">
            Platform Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            A quick overview of your LifeDrop platform.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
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

              <p className="mt-4 text-xs text-gray-400">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-gray-900">
          Administration Shortcuts
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/all-users"
            className="rounded-xl border border-gray-100 p-5 transition hover:border-red-200 hover:bg-red-50/50"
          >
            <h3 className="font-bold text-gray-900">User Management</h3>
            <p className="mt-2 text-sm text-gray-500">
              Manage users, update roles, and control account status.
            </p>
            <span className="mt-4 inline-block text-sm font-bold text-[#C8102E]">
              Manage Users →
            </span>
          </Link>

          <Link
            href="/dashboard/all-blood-donation-request"
            className="rounded-xl border border-gray-100 p-5 transition hover:border-red-200 hover:bg-red-50/50"
          >
            <h3 className="font-bold text-gray-900">Donation Management</h3>
            <p className="mt-2 text-sm text-gray-500">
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