"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

type Payment = {
  _id: string;
  amount: number;
  status: string;
  sessionId?: string;
};

type HistoryResponse = {
  success: boolean;
  payments: Payment[];
};

function FundingSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { data: session, isPending } = authClient.useSession();

  const [status, setStatus] = useState<
    "checking" | "completed" | "pending" | "error"
  >("checking");

  const [payment, setPayment] = useState<Payment | null>(null);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user || !sessionId) {
      setStatus("error");
      return;
    }

    let active = true;

    const verifyPayment = async () => {
      for (let attempt = 0; attempt < 10; attempt++) {
        if (!active) return;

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

          const matchedPayment = (result.payments || []).find(
            (item) => item.sessionId === sessionId
          );

          if (matchedPayment?.status === "completed") {
            if (active) {
              setPayment(matchedPayment);
              setStatus("completed");
            }
            return;
          }

          if (
            matchedPayment?.status === "failed" ||
            matchedPayment?.status === "canceled"
          ) {
            if (active) {
              setStatus("error");
            }
            return;
          }
        } catch {
          if (active && attempt === 9) {
            setStatus("pending");
          }
        }

        if (attempt < 9) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
        }
      }

      if (active) {
        setStatus("pending");
      }
    };

    verifyPayment();

    return () => {
      active = false;
    };
  }, [isPending, session, sessionId]);

  if (isPending || status === "checking") {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-[#FFFAF8]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#F7DDE2] border-t-[#C8102E]" />
        <p className="text-sm font-semibold text-[#755B61]">
          Confirming your payment...
        </p>
      </div>
    );
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#FFFAF8] px-4 py-12">
      <div className="w-full max-w-xl rounded-[28px] border border-[#F1E2E0] bg-white p-8 text-center shadow-[0_15px_50px_rgba(80,35,45,0.06)] sm:p-12">
        {status === "completed" ? (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-4xl font-bold text-green-600 ring-8 ring-green-50/60">
              ✓
            </div>

            <span className="mt-7 inline-block rounded-full bg-green-50 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.15em] text-green-700">
              Payment Confirmed
            </span>

            <h1 className="mt-4 text-3xl font-black tracking-tight text-[#351C24]">
              Payment Successful!
            </h1>

            <p className="mt-4 text-sm leading-7 text-[#927B80]">
              Thank you for supporting LifeDrop. Your contribution has been
              successfully received. Your kindness helps strengthen our blood
              donation community.
            </p>

            {payment && (
              <div className="mt-8 rounded-2xl border border-green-100 bg-green-50/70 p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-green-700">
                  Your Contribution
                </p>
                <p className="mt-3 text-4xl font-black text-green-700">
                  ${payment.amount.toFixed(2)}
                </p>
                <p className="mt-3 text-xs font-semibold text-green-700">
                  Transaction Completed Successfully
                </p>
              </div>
            )}
          </>
        ) : status === "pending" ? (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-4xl font-bold text-amber-600 ring-8 ring-amber-50/60">
              !
            </div>

            <span className="mt-7 inline-block rounded-full bg-amber-50 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.15em] text-amber-700">
              Awaiting Confirmation
            </span>

            <h1 className="mt-4 text-3xl font-black tracking-tight text-[#351C24]">
              Payment Processing
            </h1>

            <p className="mt-4 text-sm leading-7 text-[#927B80]">
              Your payment confirmation is taking longer than expected.
              Please check your funding history before trying again.
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FFF0F1] text-4xl font-bold text-[#C8102E] ring-8 ring-[#FFF0F1]/60">
              !
            </div>

            <span className="mt-7 inline-block rounded-full bg-[#FFF0F1] px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#C8102E]">
              Confirmation Unavailable
            </span>

            <h1 className="mt-4 text-3xl font-black tracking-tight text-[#351C24]">
              Payment Not Confirmed
            </h1>

            <p className="mt-4 text-sm leading-7 text-[#927B80]">
              We could not confirm your payment. Please check your funding
              history or contact support if money was deducted.
            </p>
          </>
        )}

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/funding"
            className="rounded-xl bg-[#C8102E] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#C8102E]/10 transition hover:-translate-y-0.5 hover:bg-[#A30D25]"
          >
            View Funding History
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-[#EFE2E0] px-6 py-3.5 text-sm font-bold text-[#60494E] transition hover:bg-[#FFFAF8]"
          >
            Back to Home
          </Link>
        </div>

        <p className="mt-7 text-xs text-[#B09A9F]">
          Thank you for being part of the LifeDrop community.
        </p>
      </div>
    </main>
  );
}

export default function FundingSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-[#FFFAF8]">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#F7DDE2] border-t-[#C8102E]" />
        </div>
      }
    >
      <FundingSuccessContent />
    </Suspense>
  );
}