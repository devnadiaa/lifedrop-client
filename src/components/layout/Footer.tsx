"use client";

import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/#about" },
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Find Blood Donors", href: "/search-donors" },
  { label: "Funding", href: "/funding" },
];

const usefulLinks = [
  { label: "Become a Donor", href: "/register" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Contact Us", href: "/#contact" },
  { label: "Login", href: "/login" },
];

const socialLinks = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-5 w-5"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M6.5 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5 10h3v9H5v-9Zm5 0h2.9v1.2h.1a3.2 3.2 0 0 1 2.9-1.5c3.1 0 3.7 2 3.7 4.5V19h-3v-4.3c0-1 0-2.3-1.5-2.3s-1.8 1.1-1.8 2.2V19h-3v-9Z" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "https://x.com/",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
        <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.5L5.5 22H2.3l7.3-8.4L1.8 2h6.5l4.4 6.9L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
      </svg>
    ),
  },
];

export default function Footer() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <footer className="relative overflow-hidden border-t border-gray-800 bg-[#111827] text-white transition-colors duration-300 dark:bg-black">
      <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-red-950/20 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-red-950/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 pb-8 pt-16 lg:px-8">
        <div className="grid items-start gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:gap-10">
          <div>
            <Link
              href="/"
              aria-label="LifeDrop Home"
              className="inline-flex items-center justify-start"
            >
              <Image
                src="/lifedrop-logo2.png"
                alt="LifeDrop Logo"
                width={190}
                height={65}
                priority
                className="h-auto w-[190px] object-contain"
              />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-gray-400">
              Give Blood • Save Lives. Connecting generous blood donors with
              people in need and building a healthier Bangladesh together.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-red-900/40 bg-red-950/30 px-4 py-2 text-xs font-bold text-red-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#E63946]" />
              Every Drop Counts
            </div>

            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  title={social.name}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-700 bg-[#252525] text-gray-300 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#E63946] hover:bg-[#E63946] hover:text-white"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-7 text-lg font-extrabold text-white">
              Quick Links
            </h3>

            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-gray-400 transition-all duration-200 hover:translate-x-1 hover:text-red-400"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E63946] opacity-0 transition-opacity group-hover:opacity-100" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-7 text-lg font-extrabold text-white">
              Useful Links
            </h3>

            <ul className="space-y-4">
              {usefulLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-gray-400 transition-all duration-200 hover:translate-x-1 hover:text-red-400"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E63946] opacity-0 transition-opacity group-hover:opacity-100" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-7 text-lg font-extrabold text-white">
              Get In Touch
            </h3>

            <div className="space-y-5">
              <div className="flex items-start gap-3 text-sm text-gray-400">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-950/30 text-lg text-red-400">
                  ⌖
                </span>

                <p className="pt-1.5 leading-6">Dhaka, Bangladesh</p>
              </div>

              <a
                href="mailto:info@lifedrop.com"
                className="group flex items-center gap-3 rounded-xl border border-gray-700 bg-[#252525] p-3 transition-all duration-300 hover:border-red-900 hover:shadow-md"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-950/30 text-lg text-red-400 transition-colors group-hover:bg-[#E63946] group-hover:text-white">
                  ✉
                </span>

                <span className="min-w-0 break-all text-sm font-medium text-gray-300 transition-colors group-hover:text-red-400">
                  info@lifedrop.com
                </span>
              </a>

              <div className="flex items-start gap-3 text-sm text-gray-400">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-950/30 text-lg text-red-400">
                  ♥
                </span>

                <p className="pt-1.5 leading-6">
                  Connecting donors. Saving lives.
                </p>
              </div>
            </div>

            {!isPending &&
              (session ? (
                <div className="mt-7 inline-flex items-center gap-2 rounded-xl border border-red-900/40 bg-red-950/30 px-4 py-3 text-sm font-semibold text-red-300">
                  <span className="text-[#E63946]">♥</span>
                  You're part of our LifeDrop community!
                </div>
              ) : (
                <Link
                  href="/register"
                  className="mt-7 inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#A50D25] to-[#E63946] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  Join Our Community
                  <span className="text-lg transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              ))}
          </div>
        </div>

        <div className="mt-16 border-t border-gray-800 pt-7">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} LifeDrop. All rights reserved.
            </p>

            <p className="text-sm font-medium text-gray-400">
              Made with <span className="text-[#E63946]">♥</span> for a
              healthier Bangladesh.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}