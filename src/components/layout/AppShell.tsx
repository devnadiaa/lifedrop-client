"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Chatbot from "@/components/chatbot/Chatbot";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

function AppShellContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  return (
    <>
      {!isDashboard && <Navbar />}

      {children}

      {!isDashboard && <Footer />}

      <Chatbot />
    </>
  );
}

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <Suspense
        fallback={
          <div className="min-h-screen bg-white dark:bg-[#181818]">
            {children}
          </div>
        }
      >
        <AppShellContent>{children}</AppShellContent>
      </Suspense>
    </ThemeProvider>
  );
}