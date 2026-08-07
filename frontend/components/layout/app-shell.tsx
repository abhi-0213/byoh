"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutGrid,
  Sparkles,
  ImageIcon,
  Users,
  User,
  Sun,
  Moon,
  Menu,
  X,
  Brain,
} from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers/theme-provider";

const navItems = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/companion", label: "AI Companion", icon: Brain },
  { href: "/dashboard", label: "Projects", icon: LayoutGrid },
  { href: "/inspiration", label: "Inspiration", icon: ImageIcon },
  { href: "/categories", label: "Categories", icon: Sparkles },
  { href: "/vendors/discover", label: "Nearby Vendors", icon: Users },
  { href: "/profile", label: "Profile", icon: User },
];

export function AppSidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="hidden w-[var(--sidebar-width)] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--card-solid)] lg:flex">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <Link href="/home" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-lg">
            B
          </div>
          <div>
            <span className="font-bold tracking-tight">BYOH</span>
            <p className="text-[10px] text-[var(--muted)]">Build Your Own Home</p>
          </div>
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/home" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-[var(--primary-muted)] text-[var(--primary)]"
                  : "text-[var(--muted)] hover:bg-[var(--muted-bg)] hover:text-[var(--foreground)]"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-[var(--border)] p-4">
        <p className="text-xs text-[var(--muted)]">Wenestu — your AI home companion</p>
      </div>
    </aside>
  );
}

export function AppTopBar() {
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--background)]/80 px-4 backdrop-blur-xl sm:px-6">
        <div className="flex items-center gap-3 lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-[var(--muted-bg)]">
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/home" className="font-bold">BYOH</Link>
        </div>
        <div className="hidden lg:block" />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl p-2.5 text-[var(--muted)] hover:bg-[var(--muted-bg)] hover:text-[var(--foreground)]"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <UserButton />
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-[var(--card-solid)] p-4 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-bold">BYOH</span>
              <button type="button" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex flex-col gap-1">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium",
                    pathname.startsWith(href) ? "bg-[var(--primary-muted)] text-[var(--primary)]" : "text-[var(--muted)]"
                  )}
                >
                  <Icon className="h-4 w-4" /> {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

export function MobileBottomNav({ pathname }: { pathname: string }) {
  const items = navItems.slice(0, 5);
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-xl lg:hidden">
      {items.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== "/home" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium",
              active ? "text-[var(--primary)]" : "text-[var(--muted)]"
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
