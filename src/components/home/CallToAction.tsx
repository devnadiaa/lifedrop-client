"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function CallToAction() {
  const { data: session, isPending } = authClient.useSession();

  const isLoggedIn = Boolean(session?.user);

  return (
    <section className="bg-white px-6 py-16 transition-colors duration-300 dark:bg-[#181818]">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#C8102E] px-8 py-16 text-center shadow-xl shadow-red-100 md:px-16">
        <span className="text-4xl">♥</span>

        <h2 className="mt-5 text-3xl font-extrabold text-white md:text-5xl">
          Someone Needs Your Help Today
        </h2>

        <p className="mx-auto mt-6 max-w-2xl leading-8 text-red-100">
          Your decision to donate blood can give someone another chance
          at life. Join the LifeDrop community today.
        </p>

        <Link
          href={isPending ? "#" : isLoggedIn ? "/dashboard" : "/register"}
          onClick={(event) => {
            if (isPending) event.preventDefault();
          }}
          aria-disabled={isPending}
          className={`mt-9 inline-flex rounded-full bg-white px-9 py-4 font-bold text-[#C8102E] transition hover:-translate-y-1 hover:bg-red-50 ${
            isPending ? "pointer-events-none opacity-70" : ""
          }`}
        >
          {isPending
            ? "Please wait..."
            : isLoggedIn
              ? "Go to Dashboard →"
              : "Join LifeDrop Today →"}
        </Link>
      </div>
    </section>
  );
}