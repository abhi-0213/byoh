"use client";

import { usePathname } from "next/navigation";
import { AppSidebar, AppTopBar, MobileBottomNav } from "@/components/layout/app-shell";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen app-gradient">
      <AppSidebar pathname={pathname} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopBar />
        <main className="flex-1 overflow-auto px-4 py-6 pb-24 sm:px-6 lg:pb-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
        <MobileBottomNav pathname={pathname} />
      </div>
    </div>
  );
}
