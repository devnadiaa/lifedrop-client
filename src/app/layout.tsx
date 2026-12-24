import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/layout/AppShell";
import ToastProvider from "@/components/layout/ToastProvider";

export const metadata: Metadata = {
  title: "LifeDrop | Give Blood, Save Lives",
  description:
    "LifeDrop connects blood donors with people in need across Bangladesh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <AppShell>{children}</AppShell>
        <ToastProvider />
      </body>
    </html>
  );
}