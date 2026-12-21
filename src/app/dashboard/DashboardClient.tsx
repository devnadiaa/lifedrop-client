"use client";

import { authClient } from "@/lib/auth-client";
import DonorDashboardHome from "@/components/dashboard/donor/DonorDashboardHome";
import AdminDashboardHome from "@/components/dashboard/admin/AdminDashboardHome";
import VolunteerDashboardHome from "@/components/dashboard/volunteer/VolunteerDashboardHome";

type UserWithRole = {
  role?: string;
};

export default function DashboardClient() {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as UserWithRole | undefined;
  const role = user?.role?.toLowerCase();

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
      </div>
    );
  }

  if (role === "admin") {
    return <AdminDashboardHome />;
  }

  if (role === "volunteer") {
    return <VolunteerDashboardHome />;
  }

  return <DonorDashboardHome />;
}