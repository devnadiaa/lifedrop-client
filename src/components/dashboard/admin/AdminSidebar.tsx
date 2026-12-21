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
  { label: "Overview", href: "/dashboard", icon: "⌂" },
  { label: "All Users", href: "/dashboard/all-users", icon: "♙" },
  {
    label: "All Donation Requests",
    href: "/dashboard/all-blood-donation-request",
    icon: "♡",
  },
  {
    label: "Volunteer Applications",
    href: "/dashboard/volunteer-applications",
    icon: "♥",
  },
  { label: "My Profile", href: "/dashboard/profile", icon: "◉" },
];

export default function AdminSidebar() {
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
    <aside className="flex min-h-screen w-full shrink-0 flex-col border-r border-pink-100 bg-[#FFF1F3] text-gray-800 lg:sticky lg:top-0 lg:h-screen lg:w-72">
      <div className="border-b border-pink-100 px-6 py-5">
        <Link href="/" className="inline-flex items-center">
          <Image
            src="/lifedrop-logo.png"
            alt="LifeDrop"
            width={180}
            height={55}
            priority
            className="h-auto w-44 object-contain"
          />
        </Link>

        <div className="mt-0">
          <h2 className="text-xl font-extrabold text-gray-900">
            Admin Dashboard
          </h2>
          <p className="text-sm text-gray-500">
            Manage your platform
          </p>
        </div>
      </div>

      <div className="border-b border-pink-100 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#C8102E] text-lg font-bold text-white">
            {user?.image ? (
              <img
                src={user.image}
                alt={user.name || "Admin"}
                className="h-full w-full object-cover"
              />
            ) : (
              user?.name?.charAt(0)?.toUpperCase() || "A"
            )}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-gray-900">
              {user?.name || "Administrator"}
            </p>
            <p className="truncate text-xs text-gray-500">
              {user?.email || "Welcome to LifeDrop"}
            </p>
          </div>
        </div>

        <span className="mt-4 inline-block rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold capitalize text-[#C8102E]">
          Admin
        </span>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-gray-400">
          Administration
        </p>

        {navigation.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[64px] items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                active
                  ? "bg-[#C8102E] text-white shadow-lg shadow-red-200"
                  : "text-gray-600 hover:bg-white hover:text-[#C8102E]"
              }`}
            >
              <span
                className={`w-5 text-center text-lg ${
                  active ? "text-white" : "text-gray-600"
                }`}
              >
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-pink-100 p-4">
        <Link
          href="/"
          className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-white hover:text-[#C8102E]"
        >
          <span>⌂</span>
          Back to Home
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#C8102E] transition hover:bg-red-100"
        >
          <span>↪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}