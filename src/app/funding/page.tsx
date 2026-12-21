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
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FFFAF8]">
        <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#F7DDE2] border-t-[#C8102E]" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFFAF8] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="relative overflow-hidden rounded-[30px] border border-[#F5E5E4] bg-gradient-to-br from-[#FFF1EF] via-[#FFF8F4] to-[#FCE8EA] px-6 py-3 sm:px-10 lg:px-14 lg:py-4">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/60 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-[#F8DADD]/50 blur-3xl" />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F1D0D5] bg-white/80 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#B4233C]">
                <span className="h-2 w-2 rounded-full bg-[#C8102E]" />
                Support LifeDrop
              </span>

              <h1 className="mt-6 text-3xl font-black leading-tight tracking-tight text-[#351C24] sm:text-4xl lg:text-5xl">
                Give Hope.
                <br />
                <span className="text-[#C8102E]">Save Lives.</span>
              </h1>

              <p className="mt-5 max-w-lg text-sm leading-7 text-[#755B61] sm:text-base">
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
                className="mt-7 inline-flex items-center gap-3 rounded-xl bg-[#C8102E] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#C8102E]/15 transition hover:-translate-y-0.5 hover:bg-[#A30D25]"
              >
                Make a Contribution
                <span aria-hidden="true">→</span>
              </button>

              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-[#896D73]">
                <span className="flex items-center gap-2">
                  <span className="text-[#C8102E]">✓</span>
                  Secure online payment
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-[#C8102E]">✓</span>
                  Digital payment receipts
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[540px] lg:max-w-[600px]">
              <div className="absolute inset-5 rounded-full bg-[#EFCBD0]/50 blur-3xl" />
              <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-white/70 p-2 shadow-[0_20px_60px_rgba(115,48,62,0.10)] backdrop-blur-sm sm:p-3">
                <img
                  src="/funding.png"
                  alt="Support LifeDrop contributions"
                  className="mx-auto block h-72 w-full scale-125 object-contain sm:h-80 lg:h-[360px]"
                />

                <div className="mt-1 rounded-2xl border border-[#F5E5E4] bg-white/90 px-5 py-2 text-center">
                  <p className="text-sm font-extrabold text-[#351C24]">
                    Together, We Make a Difference
                  </p>
                  <p className="mt-1 text-xs text-[#92777D]">
                    Every contribution matters.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#F2E5E3] bg-white p-6 shadow-[0_4px_20px_rgba(80,35,45,0.03)] transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCEAEC] text-2xl text-[#C8102E]">
                $
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-[11px] font-bold text-green-700">
                Completed
              </span>
            </div>
            <p className="mt-5 text-sm font-semibold text-[#8B7378]">
              Your Total Contribution
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-[#351C24]">
              ${totalFunding.toFixed(2)}
            </h2>
            <p className="mt-2 text-xs text-[#A18D91]">
              Based on successful payments
            </p>
          </div>

          <div className="rounded-2xl border border-[#F2E5E3] bg-white p-6 shadow-[0_4px_20px_rgba(80,35,45,0.03)] transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3E5] text-2xl text-[#D68A35]">
              ✓
            </div>
            <p className="mt-5 text-sm font-semibold text-[#8B7378]">
              Successful Payments
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-[#351C24]">
              {completedPayments.length}
            </h2>
            <p className="mt-2 text-xs text-[#A18D91]">
              Completed contributions
            </p>
          </div>

          <div className="rounded-2xl border border-[#F2E5E3] bg-white p-6 shadow-[0_4px_20px_rgba(80,35,45,0.03)] transition hover:-translate-y-1 hover:shadow-md sm:col-span-2 lg:col-span-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0ECFF] text-2xl text-[#7862C8]">
              ↗
            </div>
            <p className="mt-5 text-sm font-semibold text-[#8B7378]">
              Total Transactions
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-[#351C24]">
              {payments.length}
            </h2>
            <p className="mt-2 text-xs text-[#A18D91]">
              All payment attempts
            </p>
          </div>
        </section>

        <section className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div
            id="contribution"
            className="overflow-hidden rounded-[26px] border border-[#F1E2E0] bg-white shadow-[0_8px_35px_rgba(80,35,45,0.04)]"
          >
            <div className="border-b border-[#F5E9E7] bg-gradient-to-r from-[#FFF4F2] to-white px-6 py-6 sm:px-8">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#C8102E]">
                Make a Contribution
              </span>
              <h2 className="mt-2 text-2xl font-black text-[#351C24]">
                Support Our Mission
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#927B80]">
                Choose an amount and help us build a stronger donation
                community.
              </p>
            </div>

            <div className="p-6 sm:p-8">
              <label className="text-sm font-bold text-[#51383E]">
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
                        ? "border-[#C8102E] bg-[#FFF0F1] text-[#C8102E] shadow-sm"
                        : "border-[#EFE2E0] bg-white text-[#60494E] hover:border-[#E8AAB4] hover:bg-[#FFFAF9]"
                    }`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>

              <div className="mt-7">
                <label
                  htmlFor="customAmount"
                  className="mb-2 block text-sm font-bold text-[#51383E]"
                >
                  Or enter a custom amount
                </label>

                <div className="flex items-center overflow-hidden rounded-xl border border-[#EEDFDA] bg-[#FFFCFB] transition focus-within:border-[#C8102E] focus-within:ring-4 focus-within:ring-[#C8102E]/5">
                  <span className="border-r border-[#F0E4E1] px-4 py-4 text-sm font-bold text-[#987D83]">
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
                    className="w-full bg-transparent px-4 py-4 text-sm font-semibold text-[#351C24] outline-none placeholder:text-[#C0ACB0]"
                  />
                </div>
                <p className="mt-2 text-xs text-[#A18D91]">
                  Minimum $1 · Maximum $5,000
                </p>
              </div>

              <div className="mt-6 rounded-2xl border border-[#F4DDE0] bg-[#FFF5F5] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#92777D]">
                      Your Contribution
                    </p>
                    <p className="mt-1 text-xs text-[#B49CA1]">
                      One-time payment
                    </p>
                  </div>
                  <span className="text-3xl font-black tracking-tight text-[#C8102E]">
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

              <p className="mt-4 text-center text-xs leading-5 text-[#A18D91]">
                🔒 Secure payment processing powered by Stripe.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-[26px] border border-[#F1E2E0] bg-white shadow-[0_8px_35px_rgba(80,35,45,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5E9E7] px-6 py-6 sm:px-8">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#C8102E]">
                  Transaction Records
                </span>
                <h2 className="mt-2 text-2xl font-black text-[#351C24]">
                  Funding History
                </h2>
                <p className="mt-1 text-sm text-[#927B80]">
                  Keep track of your contributions.
                </p>
              </div>

              <span className="rounded-full border border-[#F3DDE0] bg-[#FFF3F4] px-4 py-2 text-xs font-extrabold text-[#C8102E]">
                {payments.length} Payments
              </span>
            </div>

            <div className="space-y-3 p-5 sm:p-7">
              {payments.map((payment) => (
                <div
                  key={payment._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F1E8E6] bg-[#FFFCFB] p-4 transition hover:border-[#EBC9CE] hover:bg-[#FFF8F7] sm:p-5"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FCEAEC] text-xl font-bold text-[#C8102E]">
                      $
                    </div>

                    <div className="min-w-0">
                      <p className="text-lg font-black text-[#351C24]">
                        ${payment.amount.toFixed(2)}
                      </p>

                      <p className="mt-1 text-xs text-[#9B858A]">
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
                            ? "bg-green-50 text-green-700"
                            : payment.status === "pending"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-700"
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
                      className="rounded-xl border border-[#F0D4D8] bg-white px-4 py-2.5 text-xs font-bold text-[#C8102E] transition hover:bg-[#FFF0F1] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {downloading === payment._id
                        ? "Downloading..."
                        : "↓ Download Receipt"}
                    </button>
                  )}
                </div>
              ))}

              {payments.length === 0 && (
                <div className="rounded-2xl border border-dashed border-[#EEDFDA] bg-[#FFFAF8] px-5 py-14 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FCEAEC] text-3xl text-[#C8102E]">
                    ♡
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold text-[#51383E]">
                    No Funding History Yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#9B858A]">
                    Your contributions will appear here after you complete
                    your first payment.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#F1E2E0] bg-white px-6 py-5 text-center">
          <p className="text-sm font-semibold text-[#755B61]">
            Thank you for being part of the LifeDrop community.
          </p>
          <p className="mt-1 text-xs text-[#A18D91]">
            Your support helps us bring people together through the power of
            giving.
          </p>
        </section>
      </div>
    </main>
  );
}