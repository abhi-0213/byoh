import Link from "next/link";
import { Home, LayoutDashboard, Grid3X3, Users, User } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects/new", label: "New Project", icon: Home },
  { href: "/categories", label: "Categories", icon: Grid3X3 },
  { href: "/vendors", label: "Vendors", icon: Users },
  { href: "/profile", label: "Profile", icon: User },
];

export function DashboardNav({ pathname }: { pathname: string }) {
  return (
    <nav className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-black/20 p-4 backdrop-blur-xl lg:flex">
      <Link href="/" className="mb-8 flex items-center gap-2 px-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-sm font-bold text-white">
          B
        </div>
        <span className="text-lg font-bold text-white">BYOH</span>
      </Link>
      <div className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              pathname.startsWith(href)
                ? "bg-violet-500/20 text-violet-300"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function MobileNav({ pathname }: { pathname: string }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-white/10 bg-black/80 backdrop-blur-xl lg:hidden">
      {navItems.slice(0, 4).map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex flex-1 flex-col items-center gap-1 py-3 text-xs",
            pathname.startsWith(href) ? "text-violet-400" : "text-gray-500"
          )}
        >
          <Icon className="h-5 w-5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
