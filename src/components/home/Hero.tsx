"use client";

import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function Hero() {
  const { data: session, isPending } = authClient.useSession();
  const isLoggedIn = Boolean(session?.user);

  return (
    <section className="bg-white px-4 py-5 transition-colors duration-300 dark:bg-[#181818] sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[28px] border border-gray-100 bg-[#FFF1F3] shadow-sm transition-colors duration-300 dark:border-gray-700 dark:bg-[#252525] md:min-h-[390px] md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative flex flex-col justify-center px-7 py-7 sm:px-10 lg:px-12 lg:py-7">
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full border-[45px] border-[#C8102E]/5" />

          <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[55px] border-[#C8102E]/5" />

          <div className="relative z-10">
            <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-red-100 bg-white px-5 py-2 shadow-sm dark:border-gray-700 dark:bg-[#351d22]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E63946]" />
              <span className="text-sm font-bold tracking-wide text-[#C8102E] sm:text-base">
                Every Drop Counts
              </span>
            </div>

            <h1 className="max-w-xl text-[42px] font-extrabold leading-[1.12] tracking-tight text-[#252525] dark:text-gray-100 sm:text-5xl lg:text-[56px]">
              Your Donation
              <br />
              Can Save a
              <span className="text-[#C8102E]"> Life.</span>
            </h1>

            <p className="mt-4 max-w-lg text-base leading-7 text-gray-600 dark:text-gray-300 sm:text-lg sm:leading-8">
              A single blood donation can make a meaningful difference.
              Join our community of donors and help connect people with
              the blood they urgently need across Bangladesh.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Link
                href={isPending ? "#" : isLoggedIn ? "/dashboard" : "/register"}
                onClick={(event) => {
                  if (isPending) event.preventDefault();
                }}
                aria-disabled={isPending}
                className={`inline-flex items-center justify-center gap-3 rounded-full bg-[#C8102E] px-8 py-3 text-base font-bold text-white shadow-lg shadow-red-200 transition duration-300 hover:-translate-y-1 hover:bg-[#A50D25] hover:shadow-xl dark:shadow-none ${
                  isPending ? "pointer-events-none opacity-70" : ""
                }`}
              >
                {isPending
                  ? "Please wait..."
                  : isLoggedIn
                    ? "Go to Dashboard"
                    : "Join as a Donor"}
                <span className="text-xl">→</span>
              </Link>

              <Link
                href="/search-donors"
                className="inline-flex items-center justify-center gap-3 rounded-full border border-[#C8102E] bg-white px-8 py-3 text-base font-bold text-[#C8102E] transition duration-300 hover:-translate-y-1 hover:bg-[#FFF1F3] dark:bg-[#252525] dark:hover:bg-[#351d22]"
              >
                <span className="text-xl">⌕</span>
                Search Donors
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap gap-9 border-t border-[#E8C7CC] pt-5 dark:border-gray-600 sm:gap-12">
              <div>
                <h3 className="text-3xl font-extrabold tracking-tight text-[#C8102E] sm:text-4xl">
                  8
                </h3>
                <p className="mt-2 text-sm font-semibold text-gray-500 dark:text-gray-400 sm:text-base">
                  Blood Groups
                </p>
              </div>

              <div>
                <h3 className="text-3xl font-extrabold tracking-tight text-[#C8102E] sm:text-4xl">
                  64
                </h3>
                <p className="mt-2 text-sm font-semibold text-gray-500 dark:text-gray-400 sm:text-base">
                  Districts
                </p>
              </div>

              <div>
                <h3 className="text-3xl font-extrabold tracking-tight text-[#C8102E] sm:text-4xl">
                  1
                </h3>
                <p className="mt-2 text-sm font-semibold text-gray-500 dark:text-gray-400 sm:text-base">
                  Shared Mission
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex min-h-[320px] items-center justify-center sm:min-h-[420px] md:min-h-full">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[45px] border-[#C8102E]/5" />

          <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[55px] border-[#C8102E]/5" />

          <Image
            src="/lifedrop-hero.png"
            alt="Healthcare professional helping a blood donor"
            width={1728}
            height={1024}
            priority
            sizes="(max-width: 768px) 100vw, 60vw"
            className="relative z-10 h-auto w-[112%] max-w-none object-contain md:w-[118%]"
          />
        </div>
      </div>
    </section>
  );
}