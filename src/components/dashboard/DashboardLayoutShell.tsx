"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import AdminSidebar from "@/components/dashboard/admin/AdminSidebar";
import DonorSidebar from "@/components/dashboard/donor/DonorSidebar";
import VolunteerSidebar from "@/components/dashboard/volunteer/VolunteerSidebar";

type UserWithRole = {
  role?: string;
};

export default function DashboardLayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as UserWithRole | undefined;
  const role = user?.role?.toLowerCase() || "donor";

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7F8] transition-colors duration-300 dark:bg-[#181818]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
          <p className="mt-4 text-sm font-medium text-gray-500 dark:text-gray-400">
            Preparing your dashboard...
          </p>
        </div>
      </div>
    );
  }

  const sidebar =
    role === "admin" ? (
      <AdminSidebar />
    ) : role === "volunteer" ? (
      <VolunteerSidebar />
    ) : (
      <DonorSidebar />
    );

  return (
    <div className="min-h-screen bg-[#F7F7F8] transition-colors duration-300 dark:bg-[#181818] lg:flex">
      {sidebar}

      <main className="min-w-0 flex-1 bg-[#F7F7F8] p-4 transition-colors duration-300 dark:bg-[#181818] sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}