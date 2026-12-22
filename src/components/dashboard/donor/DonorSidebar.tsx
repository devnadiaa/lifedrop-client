"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type UserWithRole = {
  name?: string;
  email?: string;
  image?: string | null;
};

const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: "⌂",
  },
  {
    label: "My Donation Requests",
    href: "/dashboard/my-donation-requests",
    icon: "♡",
  },
  {
    label: "My Donation History",
    href: "/dashboard/my-donation-history",
    icon: "♥",
  },
  {
    label: "Create Donation Request",
    href: "/dashboard/create-donation-request",
    icon: "＋",
  },
  {
    label: "Become a Volunteer",
    href: "/dashboard/become-volunteer",
    icon: "♥",
  },
  {
    label: "My Profile",
    href: "/dashboard/profile",
    icon: "◉",
  },
];

export default function DonorSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const user = session?.user as UserWithRole | undefined;

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="flex min-h-screen w-full shrink-0 flex-col border-r border-gray-100 bg-white text-gray-800 lg:sticky lg:top-0 lg:h-screen lg:w-[280px]">
      <div className="border-b border-gray-100 px-5 py-3">
        <Link href="/" className="flex h-12 items-center">
          <Image
            src="/lifedrop-logo.png"
            alt="LifeDrop"
            width={180}
            height={55}
            priority
            className="h-[104px] w-auto max-w-[460px] object-contain object-left"
          />
        </Link>
      </div>

      <div className="border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3 rounded-xl bg-[#FFF5F6] p-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#C8102E] text-lg font-bold text-white">
            {user?.image ? (
              <img
                src={user.image}
                alt={user.name || "Donor"}
                className="h-full w-full object-cover"
              />
            ) : (
              user?.name?.charAt(0)?.toUpperCase() || "D"
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-gray-900">
              {user?.name || "Donor"}
            </p>
            <p className="truncate text-xs text-gray-500">
              {user?.email || "Welcome to LifeDrop"}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Account Role
          </span>
          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#C8102E]">
            Donor
          </span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-5">
        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.15em] text-gray-400">
          Main Menu
        </p>

        <div className="space-y-1.5">
          {navigation.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex min-h-[48px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? "bg-[#C8102E] text-white shadow-md shadow-red-100"
                    : "text-gray-600 hover:bg-[#FFF1F3] hover:text-[#C8102E]"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg transition ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-gray-50 text-gray-500 group-hover:bg-white group-hover:text-[#C8102E]"
                  }`}
                >
                  {item.icon}
                </span>

                <span className="flex-1">{item.label}</span>

                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-gray-100 p-4">
        <Link
          href="/"
          className="mb-2 flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-[#C8102E]"
        >
          <span className="text-lg">⌂</span>
          Back to Home
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl bg-[#FFF1F3] px-3.5 text-sm font-semibold text-[#C8102E] transition hover:bg-red-100"
        >
          <span className="text-lg">↪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}