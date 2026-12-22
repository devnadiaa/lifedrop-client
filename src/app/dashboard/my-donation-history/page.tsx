"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  inprogress: "bg-blue-50 text-blue-700",
  done: "bg-green-50 text-green-700",
  canceled: "bg-red-50 text-red-700",
};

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
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">
          My Donation History
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Track the blood donations you have accepted for other people.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Donations
          </p>
          <p className="mt-2 text-3xl font-extrabold text-gray-900">
            {history.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            In Progress
          </p>
          <p className="mt-2 text-3xl font-extrabold text-blue-600">
            {inProgressCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Completed
          </p>
          <p className="mt-2 text-3xl font-extrabold text-green-600">
            {completedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Canceled
          </p>
          <p className="mt-2 text-3xl font-extrabold text-red-600">
            {canceledCount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Donation Records
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Showing {filteredHistory.length} of {history.length} donations
          </p>
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#C8102E]"
        >
          <option value="all">All Donations</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Completed</option>
          <option value="canceled">Canceled</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-5 py-4">Recipient</th>
              <th className="px-5 py-4">Blood Group</th>
              <th className="px-5 py-4">Location</th>
              <th className="px-5 py-4">Donation Date</th>
              <th className="px-5 py-4">Requester</th>
              <th className="px-5 py-4">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {filteredHistory.map((item, index) => (
              <tr key={item.assignmentId || `${item.requestId}-${index}`}>
                <td className="px-5 py-4">
                  <p className="font-bold text-gray-900">
                    {item.recipientName}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {item.hospitalName}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-lg bg-red-50 px-3 py-2 font-bold text-[#C8102E]">
                    {item.recipientBloodGroup}
                  </span>
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {item.recipientUpazila}, {item.recipientDistrict}
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {item.donationDate}
                  <p className="mt-1 text-xs">{item.donationTime}</p>
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {item.requesterName || "Requester"}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyles[item.status] ||
                      "bg-gray-100 text-gray-700"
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
                  className="px-5 py-12 text-center text-gray-500"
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
  );
}