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
    label: "Create Donation Request",
    href: "/dashboard/create-donation-request",
    icon: "+",
  },
  {
    label: "Become a Volunteer",
    href: "/dashboard/become-volunteer",
    icon: "♥",
  },
  {
    label: "My Profile",
    href: "/dashboard/profile",
    icon: "◎",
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
    <aside className="flex min-h-screen w-full shrink-0 flex-col border-r border-pink-100 bg-[#FFF1F3] text-gray-800 lg:sticky lg:top-0 lg:h-screen lg:w-72">
      <div className="border-b border-pink-100 px-6 py-6">
        <Link href="/" className="flex flex-col items-start">
          <Image
            src="/lifedrop-logo.png"
            alt="LifeDrop Logo"
            width={220}
            height={80}
            priority
            className="h-auto w-44 object-contain"
          />

          <div className="mt-2">
            <h2 className="text-lg font-extrabold text-gray-900">
              Donor Dashboard
            </h2>
            <p className="mt-1 text-xs font-medium text-gray-500">
              Manage your donations
            </p>
          </div>
        </Link>
      </div>

      <div className="border-b border-pink-100 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#C8102E] text-lg font-bold text-white shadow-sm">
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

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-gray-900">
              {user?.name || "Donor"}
            </p>
            <p className="truncate text-xs text-gray-500">
              {user?.email || "Welcome to LifeDrop"}
            </p>
          </div>
        </div>

        <span className="mt-4 inline-flex rounded-full bg-red-100 px-4 py-1.5 text-xs font-bold capitalize text-[#C8102E]">
          Donor
        </span>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-gray-500">
          Donor Menu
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
                  ? "bg-[#C8102E] text-white shadow-md shadow-red-200"
                  : "text-gray-700 hover:bg-pink-100 hover:text-[#C8102E]"
              }`}
            >
              <span className="flex w-6 shrink-0 items-center justify-center text-2xl">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-pink-100 p-4">
        <Link
          href="/"
          className="mb-2 flex min-h-[48px] items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-pink-100 hover:text-[#C8102E]"
        >
          <span className="w-6 text-center text-lg">⌂</span>
          Back to Home
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#C8102E] transition hover:bg-red-100"
        >
          <span className="w-6 text-center text-lg">↪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}