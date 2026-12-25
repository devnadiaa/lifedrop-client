"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useTheme } from "@/components/providers/ThemeProvider";

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const { theme, toggleTheme, mounted } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const isThemeReady = hydrated && mounted;

  const user = session?.user;
  const isLoggedIn = Boolean(user);

  const userRole =
    (user as typeof user & { role?: string })?.role || "donor";

  const logoSrc =
    isThemeReady && theme === "dark"
      ? "/lifedrop-logo2.png"
      : "/lifedrop-logo.png";

  const handleLogout = async () => {
    try {
      await authClient.signOut();

      setUserMenuOpen(false);
      setMenuOpen(false);

      window.location.replace("/login");
    } catch {
      console.error("Logout failed.");
    }
  };

  const closeMenus = () => {
    setUserMenuOpen(false);
    setMenuOpen(false);
  };

  const navLinks = isLoggedIn
    ? [
        { name: "Donation Requests", href: "/donation-requests" },
        { name: "Funding", href: "/funding" },
        { name: "Contact", href: "/#contact" },
      ]
    : [
        { name: "Donation Requests", href: "/donation-requests" },
        { name: "Find Donors", href: "/search-donors" },
        { name: "Contact", href: "/#contact" },
      ];

  const themeIcon = !isThemeReady
    ? " "
    : theme === "dark"
      ? "☀️"
      : "🌙";

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white dark:border-gray-800 dark:bg-[#181818]">
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            key={logoSrc}
            src={logoSrc}
            alt="LifeDrop"
            width={190}
            height={65}
            priority
            className="h-auto w-[165px] object-contain"
          />
        </Link>

        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 lg:flex">
          <Link
            href="/"
            className="text-[15px] font-semibold text-[#252525] transition hover:text-[#C8102E] dark:text-gray-200"
          >
            Home
          </Link>

          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="whitespace-nowrap text-[15px] font-semibold text-[#252525] transition hover:text-[#C8102E] dark:text-gray-200"
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-4 lg:flex">
          <button
            onClick={toggleTheme}
            disabled={!isThemeReady}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-lg transition hover:bg-[#FFF1F3] disabled:cursor-wait dark:border-gray-700 dark:hover:bg-gray-800"
          >
            {themeIcon}
          </button>

          {!isPending && !isLoggedIn && (
            <div className="flex items-center gap-5">
              <Link
                href="/login"
                className="text-[15px] font-semibold text-[#252525] transition hover:text-[#C8102E] dark:text-gray-200"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-[#C8102E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A50D25]"
              >
                Become a Donor
              </Link>
            </div>
          )}

          {user && (
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard/profile"
                onClick={closeMenus}
                className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-[#FFF1F3] dark:hover:bg-gray-800"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || "User"}
                    className="h-11 w-11 rounded-full border-2 border-red-100 object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFF1F3] text-lg font-bold text-[#C8102E]">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="max-w-[130px] truncate text-sm font-bold text-[#252525] dark:text-gray-100">
                    {user.name || "LifeDrop User"}
                  </p>

                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[#C8102E]">
                    {userRole}
                  </p>
                </div>
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((current) => !current)}
                  aria-label="Open account menu"
                  aria-expanded={userMenuOpen}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border text-lg transition ${
                    userMenuOpen
                      ? "border-red-200 bg-[#FFF1F3] text-[#C8102E]"
                      : "border-gray-200 text-gray-600 hover:border-red-200 hover:bg-[#FFF1F3] hover:text-[#C8102E] dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  }`}
                >
                  ⚙️
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full z-[60] mt-3 w-60 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl dark:border-gray-700 dark:bg-[#252525]">
                    <div className="border-b border-gray-100 bg-[#FFF1F3] px-5 py-4 dark:border-gray-700 dark:bg-[#351d22]">
                      <p className="truncate text-sm font-bold text-[#252525] dark:text-gray-100">
                        {user.name || "LifeDrop User"}
                      </p>

                      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#C8102E]">
                        {userRole}
                      </p>
                    </div>

                    <div className="p-2">
                      <Link
                        href="/dashboard"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-[#FFF1F3] hover:text-[#C8102E] dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        <span>▦</span>
                        Dashboard
                      </Link>

                      <Link
                        href="/dashboard/profile"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-[#FFF1F3] hover:text-[#C8102E] dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        <span>♙</span>
                        My Profile
                      </Link>

                      <div className="my-2 border-t border-gray-100 dark:border-gray-700" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950"
                      >
                        <span>↪</span>
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          <button
            onClick={toggleTheme}
            disabled={!isThemeReady}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-lg disabled:cursor-wait dark:border-gray-700"
          >
            {themeIcon}
          </button>

          <button
            onClick={() => setMenuOpen((current) => !current)}
            aria-label="Toggle navigation"
            className="text-2xl text-[#252525] dark:text-gray-200"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-6 py-5 shadow-lg dark:border-gray-800 dark:bg-[#181818] lg:hidden">
          <div className="flex flex-col gap-4">
            <Link
              href="/"
              onClick={closeMenus}
              className="text-sm font-semibold text-[#252525] dark:text-gray-200"
            >
              Home
            </Link>

            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={closeMenus}
                className="text-sm font-semibold text-[#252525] dark:text-gray-200"
              >
                {link.name}
              </Link>
            ))}

            {!isPending && !isLoggedIn && (
              <>
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="text-sm font-semibold text-[#252525] dark:text-gray-200"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenus}
                  className="rounded-full bg-[#C8102E] px-5 py-3 text-center text-sm font-semibold text-white"
                >
                  Become a Donor
                </Link>
              </>
            )}

            {user && (
              <>
                <Link
                  href="/dashboard/profile"
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl bg-[#FFF1F3] p-3 dark:bg-[#351d22]"
                >
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "User"}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white font-bold text-[#C8102E]">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                  )}

                  <div>
                    <p className="text-sm font-bold text-[#252525] dark:text-gray-100">
                      {user.name || "LifeDrop User"}
                    </p>

                    <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[#C8102E]">
                      {userRole}
                    </p>
                  </div>
                </Link>

                <Link
                  href="/dashboard"
                  onClick={closeMenus}
                  className="text-sm font-semibold text-[#252525] dark:text-gray-200"
                >
                  Dashboard
                </Link>

                <Link
                  href="/dashboard/profile"
                  onClick={closeMenus}
                  className="text-sm font-semibold text-[#252525] dark:text-gray-200"
                >
                  My Profile
                </Link>

                <button
                  onClick={handleLogout}
                  className="text-left text-sm font-semibold text-red-600"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}