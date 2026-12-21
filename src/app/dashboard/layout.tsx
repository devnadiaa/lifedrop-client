import DashboardLayoutShell from "@/components/dashboard/DashboardLayoutShell";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <DashboardLayoutShell>{children}</DashboardLayoutShell>;
}