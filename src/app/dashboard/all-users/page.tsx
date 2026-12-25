"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type User = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "donor" | "volunteer" | "admin";
  status: "active" | "blocked";
  bloodGroup?: string;
  district?: string;
};

type UsersResponse = {
  success: boolean;
  users: User[];
};

export default function AllUsersPage() {
  const { data: session, isPending } = authClient.useSession();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const currentUserId = session?.user?.id;

  const loadUsers = async () => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<UsersResponse>("/api/admin/users", {
        token,
        cache: "no-store",
      });

      setUsers(result.users || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isPending || !session?.user) return;
    loadUsers();
  }, [isPending, session]);

  const updateUser = async (
    userId: string,
    action: "status" | "role",
    value: string
  ) => {
    try {
      setUpdatingUserId(userId);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      await apiRequest(`/api/admin/users/${userId}/${action}`, {
        method: "PATCH",
        token,
        body: JSON.stringify(
          action === "status" ? { status: value } : { role: value }
        ),
      });

      toast.success(
        action === "status"
          ? "User status updated successfully."
          : "User role updated successfully."
      );

      setUsers((current) =>
        current.map((user) =>
          user._id === userId ? { ...user, [action]: value } : user
        )
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update user."
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  const activeUsers = users.filter((user) => user.status === "active").length;
  const blockedUsers = users.filter((user) => user.status === "blocked").length;
  const donorUsers = users.filter((user) => user.role === "donor").length;
  const volunteerUsers = users.filter(
    (user) => user.role === "volunteer"
  ).length;

  const filteredUsers = users.filter((user) => {
    const matchesStatus = filter === "all" || user.status === filter;
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const searchValue = search.toLowerCase().trim();

    const matchesSearch =
      user.name?.toLowerCase().includes(searchValue) ||
      user.email?.toLowerCase().includes(searchValue) ||
      user.district?.toLowerCase().includes(searchValue) ||
      user.bloodGroup?.toLowerCase().includes(searchValue);

    return matchesStatus && matchesRole && matchesSearch;
  });

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-8 text-gray-900 dark:text-gray-100">
      <section className="relative isolate overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-r from-[#650D20] via-[#A50D25] to-[#E63946] shadow-xl shadow-red-950/20 transition-all duration-300 dark:border-white/10 dark:bg-gradient-to-r dark:from-[#181818] dark:via-[#241B1E] dark:to-[#65182B]">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[40px] border-white/[0.07]" />
        <div className="pointer-events-none absolute -bottom-24 right-[18%] h-64 w-64 rounded-full bg-white/[0.08] blur-3xl" />

        <div className="relative z-10 grid gap-4 px-5 py-5 sm:px-8 sm:py-6 lg:grid-cols-[1fr_auto] lg:items-center lg:px-9 lg:py-7">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-white sm:text-xs">
                LifeDrop Administration
              </span>
            </div>

            <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white/75 sm:text-xs">
              Community & Account Control
            </p>

            <h1 className="mt-2 text-4xl font-black leading-tight tracking-tight text-black sm:text-5xl lg:text-6xl dark:text-[#E63946]">
              All Users
              <span className="mt-1 block text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-3xl">
                One Community. Every Life Matters.
              </span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-white/95 sm:text-base">
              Oversee your LifeDrop community with confidence. Manage member
              accounts, assign roles, monitor activity, and keep your
              blood donation network organized in one place.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <div className="flex items-center gap-2.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 backdrop-blur-md">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-lg text-white">
                  ♙
                </span>
                <div>
                  <p className="text-lg font-black leading-none text-white">
                    {users.length}
                  </p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/75">
                    Total Members
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 backdrop-blur-md">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-lg text-white">
                  ♥
                </span>
                <div>
                  <p className="text-xs font-extrabold leading-none text-white">
                    Donor Network
                  </p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/75">
                    Saving Lives Together
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative hidden h-44 w-44 items-center justify-center lg:flex">
            <div className="absolute inset-0 rounded-full border border-white/20" />
            <div className="absolute inset-5 rounded-full border border-white/15" />
            <div className="absolute inset-10 rounded-full bg-white/[0.07] backdrop-blur-sm" />
            <div className="relative flex h-28 w-28 items-center justify-center rounded-[1.7rem] border border-white/25 bg-white/10 text-6xl text-white shadow-2xl backdrop-blur-md">
              ♥
            </div>
          </div>
        </div>

        <div className="relative z-10 border-t border-white/20 bg-black/[0.08] px-5 py-2.5 backdrop-blur-sm sm:px-8 lg:px-9">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] font-bold tracking-wider text-white/85 sm:text-xs">
              MEMBER MANAGEMENT
            </p>
            <p className="text-[10px] font-semibold text-white/85 sm:text-xs">
              Manage your community. Make every connection count.
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-red-900/5 dark:border-white/10 dark:bg-[#252525] dark:hover:border-red-500/30">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
              Total Users
            </p>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl text-[#C8102E] transition-transform duration-300 group-hover:scale-110 dark:bg-red-500/10 dark:text-red-400">
              ♙
            </span>
          </div>
          <p className="mt-4 text-3xl font-black text-gray-900 dark:text-white">
            {users.length}
          </p>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            Registered members
          </p>
        </div>

        <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-green-900/5 dark:border-white/10 dark:bg-[#252525] dark:hover:border-green-500/30">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
              Active Users
            </p>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-xl text-green-600 transition-transform duration-300 group-hover:scale-110 dark:bg-green-500/10 dark:text-green-400">
              ✓
            </span>
          </div>
          <p className="mt-4 text-3xl font-black text-gray-900 dark:text-white">
            {activeUsers}
          </p>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            Accounts currently active
          </p>
        </div>

        <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-900/5 dark:border-white/10 dark:bg-[#252525] dark:hover:border-blue-500/30">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
              Donors
            </p>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600 transition-transform duration-300 group-hover:scale-110 dark:bg-blue-500/10 dark:text-blue-400">
              ♥
            </span>
          </div>
          <p className="mt-4 text-3xl font-black text-gray-900 dark:text-white">
            {donorUsers}
          </p>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            Registered blood donors
          </p>
        </div>

        <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-purple-900/5 dark:border-white/10 dark:bg-[#252525] dark:hover:border-purple-500/30">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
              Volunteers
            </p>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-xl text-purple-600 transition-transform duration-300 group-hover:scale-110 dark:bg-purple-500/10 dark:text-purple-400">
              ✦
            </span>
          </div>
          <p className="mt-4 text-3xl font-black text-gray-900 dark:text-white">
            {volunteerUsers}
          </p>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            Community volunteers
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition-colors duration-300 dark:border-white/10 dark:bg-[#252525]">
        <div className="border-b border-gray-100 px-5 py-5 dark:border-white/10 sm:px-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">
                Member Directory
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Search members and manage their permissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700 dark:bg-green-500/10 dark:text-green-300">
                {activeUsers} Active
              </span>
              <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 dark:bg-red-500/10 dark:text-red-300">
                {blockedUsers} Blocked
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative md:col-span-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-gray-400">
                ⌕
              </span>
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, district..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition-all duration-200 placeholder:text-gray-400 focus:border-[#C8102E] focus:bg-white focus:ring-2 focus:ring-red-100 dark:border-white/10 dark:bg-[#1D1D1D] dark:text-gray-100 dark:focus:bg-[#222] dark:focus:ring-red-500/10"
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition-all duration-200 focus:border-[#C8102E] focus:bg-white dark:border-white/10 dark:bg-[#1D1D1D] dark:text-gray-100 dark:focus:bg-[#222]"
            >
              <option value="all">All Account Status</option>
              <option value="active">Active Users</option>
              <option value="blocked">Blocked Users</option>
            </select>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition-all duration-200 focus:border-[#C8102E] focus:bg-white dark:border-white/10 dark:bg-[#1D1D1D] dark:text-gray-100 dark:focus:bg-[#222]"
            >
              <option value="all">All Roles</option>
              <option value="donor">Donors</option>
              <option value="volunteer">Volunteers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-4 sm:px-7">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            Members{" "}
            <span className="ml-1 rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-white/10 dark:text-gray-200">
              {filteredUsers.length}
            </span>
          </p>

          {(search || filter !== "all" || roleFilter !== "all") && (
            <button
              onClick={() => {
                setSearch("");
                setFilter("all");
                setRoleFilter("all");
              }}
              className="text-xs font-bold text-[#C8102E] transition-colors hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-gray-50/80 text-xs uppercase tracking-wider text-gray-500 dark:bg-[#1E1E1E] dark:text-gray-400">
              <tr>
                <th className="px-6 py-4 font-bold">Member</th>
                <th className="px-5 py-4 font-bold">Blood Group</th>
                <th className="px-5 py-4 font-bold">District</th>
                <th className="px-5 py-4 font-bold">Role</th>
                <th className="px-5 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Manage</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-white/10">
              {filteredUsers.map((user) => (
                <tr
                  key={user._id}
                  className="transition-colors duration-200 hover:bg-red-50/40 dark:hover:bg-red-500/5"
                >
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt={user.name}
                          width={44}
                          height={44}
                          unoptimized
                          className="h-11 w-11 rounded-full border border-gray-100 object-cover dark:border-white/10"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-base font-black text-[#C8102E] dark:bg-red-500/10 dark:text-red-300">
                          {user.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="font-bold text-gray-900 dark:text-white">
                          {user.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {user.email}
                        </p>
                        {user._id === currentUserId && (
                          <span className="mt-1 inline-flex rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700 dark:bg-purple-500/10 dark:text-purple-300">
                            YOU
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-5">
                    {user.bloodGroup ? (
                      <span className="inline-flex min-w-12 justify-center rounded-lg bg-red-50 px-3 py-2 font-extrabold text-[#C8102E] dark:bg-red-500/10 dark:text-red-300">
                        {user.bloodGroup}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>

                  <td className="px-5 py-5 font-medium text-gray-600 dark:text-gray-300">
                    {user.district || "—"}
                  </td>

                  <td className="px-5 py-5">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                        user.role === "admin"
                          ? "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300"
                          : user.role === "volunteer"
                            ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                            : "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-200"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="px-5 py-5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                        user.status === "active"
                          ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300"
                          : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          user.status === "active"
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      />
                      {user.status}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    {user._id === currentUserId ? (
                      <span className="inline-flex rounded-lg bg-gray-100 px-3 py-2 text-xs font-bold text-gray-500 dark:bg-white/10 dark:text-gray-300">
                        Current Admin
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <select
                          value={user.role}
                          disabled={updatingUserId === user._id}
                          onChange={(event) =>
                            updateUser(user._id, "role", event.target.value)
                          }
                          className="max-w-32 rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs font-semibold text-gray-700 outline-none transition focus:border-[#C8102E] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-[#1D1D1D] dark:text-gray-100"
                        >
                          <option value="donor">Donor</option>
                          <option value="volunteer">Volunteer</option>
                          <option value="admin">Admin</option>
                        </select>

                        <button
                          disabled={updatingUserId === user._id}
                          onClick={() =>
                            updateUser(
                              user._id,
                              "status",
                              user.status === "active" ? "blocked" : "active"
                            )
                          }
                          className={`rounded-lg px-3 py-2 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 ${
                            user.status === "active"
                              ? "bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20"
                              : "bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-500/10 dark:text-green-300 dark:hover:bg-green-500/20"
                          }`}
                        >
                          {updatingUserId === user._id
                            ? "Saving..."
                            : user.status === "active"
                              ? "Block"
                              : "Unblock"}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-2xl text-gray-400 dark:bg-white/10">
                      ⌕
                    </div>
                    <p className="mt-4 font-bold text-gray-700 dark:text-gray-200">
                      No users found
                    </p>
                    <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-white/10 dark:bg-[#1E1E1E]">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Showing {filteredUsers.length} of {users.length} registered users
          </p>
        </div>
      </section>
    </div>
  );
}
