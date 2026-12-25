"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type DonationHistory = {
  assignmentId?: string;
  requestId: string;
  donorId: string;
  donorName?: string;
  requesterId: string;
  requesterName?: string;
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
  acceptedAt?: string;
  updatedAt?: string;
};

type HistoryResponse = {
  success: boolean;
  total: number;
  donationHistory?: DonationHistory[];
  history?: DonationHistory[];
};

const statusStyles: Record<string, string> = {
  inprogress:
    "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
  done:
    "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
  canceled:
    "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
};

const cardStyle =
  "rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#202124]";

const primaryText = "text-gray-900 dark:text-gray-100";
const secondaryText = "text-gray-500 dark:text-gray-400";

export default function MyDonationHistoryPage() {
  const { data: session, isPending } = authClient.useSession();

  const [history, setHistory] = useState<DonationHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const loadHistory = useCallback(async () => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<HistoryResponse>(
        "/api/donation-requests/history",
        {
          token,
          cache: "no-store",
        }
      );

      setHistory(result.donationHistory || result.history || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load donation history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending || !session?.user) return;

    setLoading(true);
    loadHistory();
  }, [isPending, session, loadHistory]);

  const filteredHistory = useMemo(() => {
    if (filter === "all") return history;

    return history.filter((item) => item.status === filter);
  }, [history, filter]);

  const completedCount = history.filter(
    (item) => item.status === "done"
  ).length;

  const inProgressCount = history.filter(
    (item) => item.status === "inprogress"
  ).length;

  const canceledCount = history.filter(
    (item) => item.status === "canceled"
  ).length;

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E] dark:border-white/10 dark:border-t-[#E63946]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-8">
      <div className="relative overflow-hidden rounded-2xl border border-red-100 bg-gradient-to-r from-[#FFF5F5] via-white to-[#FFE5E8] p-6 dark:border-white/10 dark:bg-gradient-to-r dark:from-[#29191D] dark:via-[#1D1D1D] dark:to-[#35151D] sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-red-200/30 blur-3xl dark:bg-red-600/10" />

        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-[#C8102E] dark:bg-red-500/15 dark:text-red-300">
              ♥ DONATION ACTIVITY
            </span>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
              My Donation History
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-gray-600 dark:text-gray-300">
              Track the blood donations you have accepted for other people.
            </p>
          </div>

          <Link
            href="/donation-requests"
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-200/50 transition hover:-translate-y-0.5 hover:bg-[#A50D25] dark:shadow-red-950/30 sm:self-center"
          >
            View Donation Requests
            <span className="text-lg">→</span>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={cardStyle}>
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
              ♥
            </div>
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">
              TOTAL DONATIONS
            </span>
          </div>
          <p className={`mt-4 text-3xl font-extrabold ${primaryText}`}>
            {history.length}
          </p>
          <p className={`mt-1 text-sm ${secondaryText}`}>
            All accepted requests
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
          <p className="mt-4 text-3xl font-extrabold text-blue-600 dark:text-blue-400">
            {inProgressCount}
          </p>
          <p className={`mt-1 text-sm ${secondaryText}`}>
            Active donations
          </p>
        </div>

        <div className={cardStyle}>
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-xl text-green-600 dark:bg-green-500/10 dark:text-green-400">
              ✓
            </div>
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">
              COMPLETED
            </span>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-green-600 dark:text-green-400">
            {completedCount}
          </p>
          <p className={`mt-1 text-sm ${secondaryText}`}>
            Successful donations
          </p>
        </div>

        <div className={cardStyle}>
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl text-red-600 dark:bg-red-500/10 dark:text-red-400">
              ×
            </div>
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">
              CANCELED
            </span>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-red-600 dark:text-red-400">
            {canceledCount}
          </p>
          <p className={`mt-1 text-sm ${secondaryText}`}>
            Canceled donations
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className={`text-lg font-extrabold ${primaryText}`}>
            Donation Records
          </h2>
          <p className={`mt-1 text-sm ${secondaryText}`}>
            Showing {filteredHistory.length} of {history.length} donations
          </p>
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#C8102E] dark:border-white/10 dark:bg-[#202124] dark:text-gray-200 dark:focus:border-red-500"
        >
          <option value="all">All Donations</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Completed</option>
          <option value="canceled">Canceled</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-white/10 dark:bg-[#202124]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 dark:bg-[#292A2D] dark:text-gray-400">
              <tr>
                <th className="px-5 py-4">Recipient</th>
                <th className="px-5 py-4">Blood Group</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Donation Date</th>
                <th className="px-5 py-4">Requester</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-white/10">
              {filteredHistory.map((item, index) => (
                <tr
                  key={item.assignmentId || `${item.requestId}-${index}`}
                  className="transition hover:bg-red-50/30 dark:hover:bg-red-500/5"
                >
                  <td className="px-5 py-4">
                    <p className={`font-bold ${primaryText}`}>
                      {item.recipientName}
                    </p>
                    <p className={`mt-1 text-xs ${secondaryText}`}>
                      {item.hospitalName}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-red-50 px-3 py-2 font-bold text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
                      {item.recipientBloodGroup}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                    {item.recipientUpazila}, {item.recipientDistrict}
                  </td>

                  <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                    {item.donationDate}
                    <p className="mt-1 text-xs text-gray-400">
                      {item.donationTime}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                    {item.requesterName || "Requester"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[item.status] ||
                        "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300"
                      }`}
                    >
                      {item.status === "done"
                        ? "Completed"
                        : item.status === "inprogress"
                          ? "In Progress"
                          : item.status === "canceled"
                            ? "Canceled"
                            : item.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredHistory.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    {history.length === 0
                      ? "You have not accepted any donation requests yet."
                      : "No donation records found for this status."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}