"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type Payment = {
  _id: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  paidAt?: string | null;
};

type HistoryResponse = {
  success: boolean;
  payments: Payment[];
};

type CheckoutResponse = {
  success: boolean;
  message: string;
  checkoutUrl: string;
};

const presetAmounts = [5, 10, 20, 50, 100];

export default function FundingPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [amount, setAmount] = useState(10);
  const [customAmount, setCustomAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);

  const loadPayments = useCallback(async () => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<HistoryResponse>(
        "/api/funding/history",
        {
          token,
          cache: "no-store",
        }
      );

      setPayments(result.payments || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load funding history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    loadPayments();
  }, [isPending, session, router, loadPayments]);

  const completedPayments = payments.filter(
    (payment) => payment.status === "completed"
  );

  const totalFunding = completedPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  const handleCheckout = async () => {
    const selectedAmount = customAmount.trim()
      ? Number(customAmount)
      : amount;

    if (
      !Number.isInteger(selectedAmount) ||
      selectedAmount < 1 ||
      selectedAmount > 5000
    ) {
      toast.error("Enter an amount between $1 and $5,000.");
      return;
    }

    setProcessing(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<CheckoutResponse>(
        "/api/funding/checkout",
        {
          method: "POST",
          token,
          body: JSON.stringify({
            amount: selectedAmount,
          }),
        }
      );

      if (!result.checkoutUrl) {
        throw new Error("Could not create Stripe checkout session.");
      }

      window.location.href = result.checkoutUrl;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Payment could not be started."
      );
      setProcessing(false);
    }
  };

  const downloadReceipt = async (paymentId: string) => {
    setDownloading(paymentId);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

      if (!backendUrl) {
        throw new Error("Backend URL is not configured.");
      }

      const response = await fetch(
        `${backendUrl.replace(/\/$/, "")}/api/funding/${paymentId}/receipt`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        }
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Could not download receipt.");
      }

      const blob = await response.blob();
      const fileUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = `lifedrop-receipt-${paymentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(fileUrl);
      }, 1000);

      toast.success("Receipt downloaded successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not download receipt."
      );
    } finally {
      setDownloading(null);
    }
  };

  const selectedAmount = customAmount.trim()
    ? Number(customAmount) || 0
    : amount;

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FFFAF8] transition-colors duration-300 dark:bg-[#181818]">
        <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#F7DDE2] border-t-[#C8102E] dark:border-[#3A2529] dark:border-t-[#E63946]" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFFAF8] px-4 py-8 transition-colors duration-300 dark:bg-[#181818] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#8F0B20] via-[#C8102E] to-[#E63946] px-6 py-3 shadow-xl shadow-red-950/10 transition-colors duration-300 dark:from-[#181818] dark:via-[#291116] dark:to-[#49101d] dark:shadow-black/30 sm:px-10 lg:px-14 lg:py-4">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-[#FFE0E5]/10 blur-3xl" />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-white" />
                Support LifeDrop
              </span>

              <h1 className="mt-6 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Give Hope.
                <br />
                <span className="text-[#FFE0E5]">Save Lives.</span>
              </h1>

              <p className="mt-5 max-w-lg text-sm leading-7 text-white/85 sm:text-base">
                Your contribution helps LifeDrop support blood donation
                initiatives and connect people who need life-saving blood.
                Every contribution makes a difference.
              </p>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("contribution")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="mt-7 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#C8102E] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#FFF1F3] focus:outline-none focus:ring-4 focus:ring-white/30"
              >
                Make a Contribution
                <span aria-hidden="true">→</span>
              </button>

              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-white/80">
                <span className="flex items-center gap-2">
                  <span className="text-white">✓</span>
                  Secure online payment
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-white">✓</span>
                  Digital payment receipts
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[540px] lg:max-w-[600px]">
              <div className="pointer-events-none absolute inset-5 rounded-full bg-white/15 blur-3xl" />

              <div className="relative overflow-hidden rounded-[28px] border border-white/30 bg-white/10 p-2 shadow-[0_20px_60px_rgba(30,0,10,0.15)] backdrop-blur-sm sm:p-3">
                <img
                  src="/funding.png"
                  alt="Support LifeDrop contributions"
                  className="mx-auto block h-72 w-full scale-125 object-contain sm:h-80 lg:h-[360px]"
                />

                <div className="mt-1 rounded-2xl border border-white/30 bg-white/15 px-5 py-2 text-center backdrop-blur-sm">
                  <p className="text-sm font-extrabold text-white">
                    Together, We Make a Difference
                  </p>
                  <p className="mt-1 text-xs text-white/75">
                    Every contribution matters.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#F2E5E3] bg-white p-6 shadow-[0_4px_20px_rgba(80,35,45,0.03)] transition duration-300 hover:-translate-y-1 hover:shadow-md dark:border-[#393033] dark:bg-[#252525] dark:shadow-black/20">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCEAEC] text-2xl text-[#C8102E] dark:bg-[#3A2026] dark:text-red-400">
                $
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-[11px] font-bold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                Completed
              </span>
            </div>

            <p className="mt-5 text-sm font-semibold text-[#8B7378] dark:text-gray-400">
              Your Total Contribution
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-tight text-[#351C24] dark:text-white">
              ${totalFunding.toFixed(2)}
            </h2>

            <p className="mt-2 text-xs text-[#A18D91] dark:text-gray-500">
              Based on successful payments
            </p>
          </div>

          <div className="rounded-2xl border border-[#F2E5E3] bg-white p-6 shadow-[0_4px_20px_rgba(80,35,45,0.03)] transition duration-300 hover:-translate-y-1 hover:shadow-md dark:border-[#393033] dark:bg-[#252525] dark:shadow-black/20">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3E5] text-2xl text-[#D68A35] dark:bg-[#392B1E] dark:text-amber-400">
              ✓
            </div>

            <p className="mt-5 text-sm font-semibold text-[#8B7378] dark:text-gray-400">
              Successful Payments
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-tight text-[#351C24] dark:text-white">
              {completedPayments.length}
            </h2>

            <p className="mt-2 text-xs text-[#A18D91] dark:text-gray-500">
              Completed contributions
            </p>
          </div>

          <div className="rounded-2xl border border-[#F2E5E3] bg-white p-6 shadow-[0_4px_20px_rgba(80,35,45,0.03)] transition duration-300 hover:-translate-y-1 hover:shadow-md dark:border-[#393033] dark:bg-[#252525] dark:shadow-black/20 sm:col-span-2 lg:col-span-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0ECFF] text-2xl text-[#7862C8] dark:bg-[#2D2842] dark:text-purple-400">
              ↗
            </div>

            <p className="mt-5 text-sm font-semibold text-[#8B7378] dark:text-gray-400">
              Total Transactions
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-tight text-[#351C24] dark:text-white">
              {payments.length}
            </h2>

            <p className="mt-2 text-xs text-[#A18D91] dark:text-gray-500">
              All payment attempts
            </p>
          </div>
        </section>

        <section className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div
            id="contribution"
            className="overflow-hidden rounded-[26px] border border-[#F1E2E0] bg-white shadow-[0_8px_35px_rgba(80,35,45,0.04)] transition-colors duration-300 dark:border-[#393033] dark:bg-[#252525] dark:shadow-black/20"
          >
            <div className="border-b border-[#F5E9E7] bg-gradient-to-r from-[#FFF4F2] to-white px-6 py-6 dark:border-[#393033] dark:from-[#302125] dark:to-[#252525] sm:px-8">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#C8102E] dark:text-red-400">
                Make a Contribution
              </span>

              <h2 className="mt-2 text-2xl font-black text-[#351C24] dark:text-white">
                Support Our Mission
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#927B80] dark:text-gray-400">
                Choose an amount and help us build a stronger donation
                community.
              </p>
            </div>

            <div className="p-6 sm:p-8">
              <label className="text-sm font-bold text-[#51383E] dark:text-gray-200">
                Select an amount
              </label>

              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {presetAmounts.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAmount(preset);
                      setCustomAmount("");
                    }}
                    className={`rounded-xl border px-2 py-4 text-sm font-extrabold transition ${
                      amount === preset && customAmount === ""
                        ? "border-[#C8102E] bg-[#FFF0F1] text-[#C8102E] shadow-sm dark:border-red-500 dark:bg-[#3A2026] dark:text-red-400"
                        : "border-[#EFE2E0] bg-white text-[#60494E] hover:border-[#E8AAB4] hover:bg-[#FFFAF9] dark:border-[#454044] dark:bg-[#202020] dark:text-gray-300 dark:hover:border-red-800 dark:hover:bg-[#2D2225]"
                    }`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>

              <div className="mt-7">
                <label
                  htmlFor="customAmount"
                  className="mb-2 block text-sm font-bold text-[#51383E] dark:text-gray-200"
                >
                  Or enter a custom amount
                </label>

                <div className="flex items-center overflow-hidden rounded-xl border border-[#EEDFDA] bg-[#FFFCFB] transition focus-within:border-[#C8102E] focus-within:ring-4 focus-within:ring-[#C8102E]/5 dark:border-[#454044] dark:bg-[#202020] dark:focus-within:border-red-500 dark:focus-within:ring-red-500/10">
                  <span className="border-r border-[#F0E4E1] px-4 py-4 text-sm font-bold text-[#987D83] dark:border-[#454044] dark:text-gray-400">
                    USD $
                  </span>

                  <input
                    id="customAmount"
                    type="number"
                    min="1"
                    max="5000"
                    step="1"
                    value={customAmount}
                    onChange={(event) =>
                      setCustomAmount(event.target.value)
                    }
                    placeholder="Enter amount"
                    className="w-full bg-transparent px-4 py-4 text-sm font-semibold text-[#351C24] outline-none placeholder:text-[#C0ACB0] dark:text-white dark:placeholder:text-gray-600"
                  />
                </div>

                <p className="mt-2 text-xs text-[#A18D91] dark:text-gray-500">
                  Minimum $1 · Maximum $5,000
                </p>
              </div>

              <div className="mt-6 rounded-2xl border border-[#F4DDE0] bg-[#FFF5F5] p-5 dark:border-[#583039] dark:bg-[#321E23]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#92777D] dark:text-gray-400">
                      Your Contribution
                    </p>

                    <p className="mt-1 text-xs text-[#B49CA1] dark:text-gray-500">
                      One-time payment
                    </p>
                  </div>

                  <span className="text-3xl font-black tracking-tight text-[#C8102E] dark:text-red-400">
                    ${selectedAmount.toLocaleString("en-US")}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={processing}
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-[#C8102E] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#C8102E]/10 transition hover:-translate-y-0.5 hover:bg-[#A30D25] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {processing ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    Continue to Secure Payment
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>

              <p className="mt-4 text-center text-xs leading-5 text-[#A18D91] dark:text-gray-500">
                🔒 Secure payment processing powered by Stripe.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-[26px] border border-[#F1E2E0] bg-white shadow-[0_8px_35px_rgba(80,35,45,0.04)] transition-colors duration-300 dark:border-[#393033] dark:bg-[#252525] dark:shadow-black/20">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5E9E7] px-6 py-6 dark:border-[#393033] sm:px-8">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#C8102E] dark:text-red-400">
                  Transaction Records
                </span>

                <h2 className="mt-2 text-2xl font-black text-[#351C24] dark:text-white">
                  Funding History
                </h2>

                <p className="mt-1 text-sm text-[#927B80] dark:text-gray-400">
                  Keep track of your contributions.
                </p>
              </div>

              <span className="rounded-full border border-[#F3DDE0] bg-[#FFF3F4] px-4 py-2 text-xs font-extrabold text-[#C8102E] dark:border-[#583039] dark:bg-[#3A2026] dark:text-red-400">
                {payments.length} Payments
              </span>
            </div>

            <div className="space-y-3 p-5 sm:p-7">
              {payments.map((payment) => (
                <div
                  key={payment._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F1E8E6] bg-[#FFFCFB] p-4 transition hover:border-[#EBC9CE] hover:bg-[#FFF8F7] dark:border-[#393438] dark:bg-[#202020] dark:hover:border-[#63313B] dark:hover:bg-[#292124] sm:p-5"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FCEAEC] text-xl font-bold text-[#C8102E] dark:bg-[#3A2026] dark:text-red-400">
                      $
                    </div>

                    <div className="min-w-0">
                      <p className="text-lg font-black text-[#351C24] dark:text-white">
                        ${payment.amount.toFixed(2)}
                      </p>

                      <p className="mt-1 text-xs text-[#9B858A] dark:text-gray-500">
                        {new Date(payment.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          }
                        )}
                      </p>

                      <span
                        className={`mt-2 inline-flex rounded-full px-3 py-1 text-[10px] font-extrabold capitalize ${
                          payment.status === "completed"
                            ? "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400"
                            : payment.status === "pending"
                              ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                              : "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </div>
                  </div>

                  {payment.status === "completed" && (
                    <button
                      type="button"
                      onClick={() => downloadReceipt(payment._id)}
                      disabled={downloading === payment._id}
                      className="rounded-xl border border-[#F0D4D8] bg-white px-4 py-2.5 text-xs font-bold text-[#C8102E] transition hover:bg-[#FFF0F1] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#63313B] dark:bg-[#2D2023] dark:text-red-400 dark:hover:bg-[#3A252A]"
                    >
                      {downloading === payment._id
                        ? "Downloading..."
                        : "↓ Download Receipt"}
                    </button>
                  )}
                </div>
              ))}

              {payments.length === 0 && (
                <div className="rounded-2xl border border-dashed border-[#EEDFDA] bg-[#FFFAF8] px-5 py-14 text-center dark:border-[#454044] dark:bg-[#202020]">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FCEAEC] text-3xl text-[#C8102E] dark:bg-[#3A2026] dark:text-red-400">
                    ♡
                  </div>

                  <h3 className="mt-5 text-lg font-extrabold text-[#51383E] dark:text-white">
                    No Funding History Yet
                  </h3>

                  <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#9B858A] dark:text-gray-400">
                    Your contributions will appear here after you complete
                    your first payment.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#F1E2E0] bg-white px-6 py-5 text-center transition-colors duration-300 dark:border-[#393033] dark:bg-[#252525]">
          <p className="text-sm font-semibold text-[#755B61] dark:text-gray-300">
            Thank you for being part of the LifeDrop community.
          </p>

          <p className="mt-1 text-xs text-[#A18D91] dark:text-gray-500">
            Your support helps us bring people together through the power of
            giving.
          </p>
        </section>
      </div>
    </main>
  );
}