"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type UserWithRole = {
  name?: string;
  email?: string;
  image?: string | null;
  role?: string;
};

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const user = session?.user as UserWithRole | undefined;
  const role = user?.role?.toLowerCase() || "donor";

  const navigation = [
    {
      label: "Overview",
      href: "/dashboard",
      roles: ["donor", "admin", "volunteer"],
      icon: "▦",
    },
    {
      label: "My Donation Requests",
      href: "/dashboard/my-donation-requests",
      roles: ["donor"],
      icon: "♡",
    },
    {
      label: "Create Donation Request",
      href: "/dashboard/create-donation-request",
      roles: ["donor"],
      icon: "+",
    },
    {
      label: "All Users",
      href: "/dashboard/all-users",
      roles: ["admin"],
      icon: "♙",
    },
    {
      label: "All Donation Requests",
      href: "/dashboard/all-blood-donation-request",
      roles: ["admin", "volunteer"],
      icon: "☷",
    },
    {
      label: "My Profile",
      href: "/dashboard/profile",
      roles: ["donor", "admin", "volunteer"],
      icon: "◉",
    },
  ];

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="w-full shrink-0 bg-[#181818] text-white lg:sticky lg:top-0 lg:h-screen lg:w-72">
      <div className="flex h-full flex-col">
        <div className="border-b border-white/10 px-6 py-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C8102E] text-2xl font-black">
              L
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-wide">
                Life<span className="text-[#E63946]">Drop</span>
              </h2>
              <p className="text-xs text-gray-400">Dashboard Portal</p>
            </div>
          </Link>
        </div>

        <div className="border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#C8102E] text-lg font-bold">
              {user?.image ? (
                <img
                  src={user.image}
                  alt={user.name || "User"}
                  className="h-full w-full object-cover"
                />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "U"
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold">
                {user?.name || "LifeDrop User"}
              </p>
              <p className="truncate text-xs text-gray-400">
                {user?.email || "Welcome"}
              </p>
            </div>
          </div>

          <span className="mt-4 inline-block rounded-full bg-[#C8102E]/20 px-3 py-1 text-xs font-bold capitalize text-[#FF7588]">
            {role}
          </span>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-gray-500">
            Main Menu
          </p>

          {navigation
            .filter((item) => item.roles.includes(role))
            .map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-[#C8102E] text-white shadow-lg shadow-red-950/30"
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="w-5 text-center text-lg">
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-300 transition hover:bg-white/10 hover:text-white"
          >
            <span>⌂</span>
            Back to Home
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#FF7588] transition hover:bg-[#C8102E]/20"
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}