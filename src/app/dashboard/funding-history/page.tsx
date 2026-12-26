"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";

type Payment = {
  _id: string;
  userName?: string;
  userEmail?: string;
  userImage?: string | null;
  amount: number;
  currency?: string;
  status: string;
  createdAt?: string;
  paidAt?: string;
};

type FundingResponse = {
  success: boolean;
  total: number;
  totalFunding: number;
  page: number;
  limit: number;
  totalPages: number;
  payments: Payment[];
  message?: string;
};

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

const formatCurrency = (amount: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount || 0);

const formatDate = (date?: string) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function FundingHistoryPage() {
  const { data: session, isPending: sessionPending } =
    authClient.useSession();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [totalFunding, setTotalFunding] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchFundingHistory = useCallback(async () => {
    if (!session?.user) return;

    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = (tokenResult as any)?.data?.token;

      if (!token) {
        throw new Error("Authentication token not found");
      }

      const response = await fetch(
        `${API_URL}/api/funding/all-history?page=${page}&limit=10`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );

      const result: FundingResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load funding history");
      }

      setPayments(result.payments || []);
      setTotal(result.total || 0);
      setTotalFunding(result.totalFunding || 0);
      setTotalPages(Math.max(result.totalPages || 1, 1));
    } catch (error) {
      console.error("Funding History Error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load funding history"
      );
    } finally {
      setLoading(false);
    }
  }, [session, page]);

  useEffect(() => {
    if (sessionPending) return;

    if (!session?.user) {
      setLoading(false);
      return;
    }

    fetchFundingHistory();
  }, [session, sessionPending, fetchFundingHistory]);

  const filteredPayments = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return payments;

    return payments.filter((payment) => {
      return (
        payment.userName?.toLowerCase().includes(value) ||
        payment.userEmail?.toLowerCase().includes(value) ||
        payment._id.toLowerCase().includes(value)
      );
    });
  }, [payments, search]);

  const pageAmount = useMemo(
    () => payments.reduce((sum, payment) => sum + payment.amount, 0),
    [payments]
  );

  if (sessionPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-gray-50 dark:bg-[#111111]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-red-200 border-t-[#C8102E]" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4 dark:bg-[#111111]">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-white/10 dark:bg-[#1D1D1D]">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Login Required
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Please login to access funding history.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] p-4 text-gray-800 transition-colors duration-300 dark:bg-[#111111] dark:text-gray-100 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#A50D25] via-[#C8102E] to-[#E63946] p-7 text-white shadow-xl shadow-red-900/10 dark:from-[#090909] dark:via-[#301018] dark:to-[#A50D25] sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-white/5 blur-2xl" />

          <div className="relative z-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest">
              <span className="h-2 w-2 rounded-full bg-green-300" />
              Administration
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Funding History
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              Monitor every successful contribution and track the financial
              support received by LifeDrop.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-lg border border-white/20 bg-white/10 px-4 py-2">
                Complete Payment Records
              </span>
              <span className="rounded-lg border border-white/20 bg-white/10 px-4 py-2">
                Secure Admin Access
              </span>
            </div>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#1D1D1D]">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
                $
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-600 dark:bg-green-500/10 dark:text-green-400">
                Completed
              </span>
            </div>

            <p className="mt-5 text-sm font-medium text-gray-500 dark:text-gray-400">
              Total Funding
            </p>

            <h2 className="mt-2 text-3xl font-black text-gray-900 dark:text-white">
              {formatCurrency(totalFunding)}
            </h2>

            <p className="mt-2 text-xs text-gray-400">
              Total successful contributions
            </p>
          </div>

          <div className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#1D1D1D]">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              ↗
            </div>

            <p className="mt-5 text-sm font-medium text-gray-500 dark:text-gray-400">
              Total Payments
            </p>

            <h2 className="mt-2 text-3xl font-black text-gray-900 dark:text-white">
              {total.toLocaleString("en-US")}
            </h2>

            <p className="mt-2 text-xs text-gray-400">
              Verified completed payments
            </p>
          </div>

          <div className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#1D1D1D] sm:col-span-2 lg:col-span-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-2xl text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
              ◈
            </div>

            <p className="mt-5 text-sm font-medium text-gray-500 dark:text-gray-400">
              Current Page Funding
            </p>

            <h2 className="mt-2 text-3xl font-black text-gray-900 dark:text-white">
              {formatCurrency(pageAmount)}
            </h2>

            <p className="mt-2 text-xs text-gray-400">
              Contributions on this page
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#1D1D1D]">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Payment Transactions
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                View successful contributions from all donors.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchFundingHistory}
              disabled={loading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#C8102E] px-5 text-sm font-bold text-white shadow-md shadow-red-900/10 transition hover:bg-[#A50D25] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className={loading ? "animate-spin" : ""}>↻</span>
              Refresh
            </button>
          </div>

          <div className="border-b border-gray-100 p-5 dark:border-white/10 sm:p-6">
            <div className="relative max-w-md">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-gray-400">
                ⌕
              </span>

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search donor, email or payment ID..."
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#C8102E] focus:ring-4 focus:ring-red-500/10 dark:border-white/10 dark:bg-[#252525] dark:text-white dark:focus:border-red-500"
              />
            </div>

            <p className="mt-3 text-xs text-gray-400">
              Search filters the transactions currently loaded on this page.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-[#252525] dark:text-gray-400">
                  <th className="px-6 py-4 font-bold">Donor Information</th>
                  <th className="px-6 py-4 font-bold">Payment ID</th>
                  <th className="px-6 py-4 font-bold">Amount</th>
                  <th className="px-6 py-4 font-bold">Payment Date</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center">
                      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-red-200 border-t-[#C8102E]" />
                      <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                        Loading payment records...
                      </p>
                    </td>
                  </tr>
                ) : filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
                        $
                      </div>
                      <h3 className="mt-4 font-bold text-gray-900 dark:text-white">
                        {search ? "No Matching Payments" : "No Funding Records"}
                      </h3>
                      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        {search
                          ? "Try another donor name, email or payment ID."
                          : "Successful contributions will appear here."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="transition hover:bg-red-50/40 dark:hover:bg-white/[0.03]"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#C8102E]/10 text-sm font-black text-[#C8102E] dark:bg-red-500/10 dark:text-red-400">
                            <span>
                              {payment.userName?.charAt(0)?.toUpperCase() || "D"}
                            </span>

                            {payment.userImage && (
                              <img
                                src={payment.userImage}
                                alt={payment.userName || "Donor"}
                                className="absolute inset-0 h-full w-full rounded-full object-cover"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="font-bold text-gray-900 dark:text-white">
                              {payment.userName || "LifeDrop Donor"}
                            </p>
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              {payment.userEmail || "Email unavailable"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
                          #{payment._id.slice(-10).toUpperCase()}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className="font-black text-gray-900 dark:text-white">
                          {formatCurrency(payment.amount, payment.currency)}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-600 dark:text-gray-300">
                        {formatDate(payment.paidAt || payment.createdAt)}
                      </td>

                      <td className="px-6 py-5">
                        <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold capitalize text-green-700 dark:bg-green-500/10 dark:text-green-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-4 border-t border-gray-100 px-5 py-5 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing page{" "}
              <span className="font-bold text-gray-900 dark:text-white">
                {page}
              </span>{" "}
              of{" "}
              <span className="font-bold text-gray-900 dark:text-white">
                {totalPages}
              </span>
              {" · "}
              {total} total payments
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1 || loading}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-[#C8102E] hover:text-[#C8102E] disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-gray-300 dark:hover:border-red-500 dark:hover:text-red-400"
              >
                Previous
              </button>

              <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-[#C8102E] px-3 text-sm font-bold text-white">
                {page}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || loading}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-[#C8102E] hover:text-[#C8102E] disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-gray-300 dark:hover:border-red-500 dark:hover:text-red-400"
              >
                Next
              </button>
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-2 rounded-xl border border-red-100 bg-red-50/70 p-4 text-xs text-gray-600 dark:border-red-500/10 dark:bg-red-500/5 dark:text-gray-400 sm:flex-row sm:items-center">
          <span className="font-bold text-[#C8102E] dark:text-red-400">
            Payment Security
          </span>
          <span>
            Only completed payments are displayed. Pending and failed
            transactions are excluded from the funding summary.
          </span>
        </div>
      </div>
    </div>
  );
}