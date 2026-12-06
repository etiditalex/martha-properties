"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  MapPin,
  MessageSquare,
  Calendar,
  LogOut,
  Newspaper,
  Quote,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/admin/utils";
import { adminPath } from "@/lib/admin/path";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useState } from "react";
import { useAdminShell } from "./AdminShellContext";

const navItems = [
  { segment: "", label: "Dashboard", icon: LayoutGrid, exact: true },
  { segment: "listings", label: "Listings", icon: MapPin },
  { segment: "inquiries", label: "Inquiries", icon: MessageSquare, badge: "inquiries" as const },
  { segment: "bookings", label: "Bookings", icon: Calendar, badge: "bookings" as const },
  { segment: "blogs", label: "Blogs", icon: Newspaper },
  { segment: "reviews", label: "Reviews", icon: Quote },
  { segment: "settings", label: "Settings", icon: Settings },
];

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { mobileOpen, setMobileOpen, profile, badges } = useAdminShell();
  const [loggingOut, setLoggingOut] = useState(false);

  const displayName = profile?.full_name || profile?.email?.split("@")[0] || "Martha";

  const handleLogout = async () => {
    setLoggingOut(true);
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push(adminPath("login"));
    router.refresh();
  };

  return (
    <aside
      className={cn(
        "z-40 flex h-dvh w-[232px] shrink-0 flex-col border-r border-black/[0.06] bg-white px-4 py-6",
        "fixed inset-y-0 left-0 shadow-2xl transition-transform duration-300 lg:static lg:shadow-none",
        mobileOpen ? "translate-x-0" : "-translate-x-[120%] lg:translate-x-0"
      )}
    >
      <div className="flex flex-col items-center px-2 pb-6 text-center">
        {profile?.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatar_url}
            alt=""
            className="h-14 w-14 rounded-full object-cover ring-4 ring-[#f3ead2]"
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f3f1ee] text-sm font-semibold text-[#1a1a1a] ring-4 ring-[#f3ead2]">
            {initials(displayName)}
          </div>
        )}
        <p className="mt-3 text-[11px] text-[#9a9a9a]">Welcome Back!</p>
        <p className="max-w-full truncate text-sm font-semibold text-[#1a1a1a]">{displayName}</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-1">
        {navItems.map((item) => {
          const href = item.segment ? adminPath(item.segment) : adminPath();
          const active = item.exact ? pathname === href : pathname.startsWith(href);
          const Icon = item.icon;
          const badgeCount =
            item.badge === "inquiries" ? badges.inquiries : item.badge === "bookings" ? badges.bookings : 0;

          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex w-fit items-center gap-3 rounded-full px-3 py-2 text-[13px] font-medium transition",
                active
                  ? "border border-[#b8860b] text-[#1a1a1a]"
                  : "border border-transparent text-[#8d8d8d] hover:text-[#1a1a1a]"
              )}
            >
              <Icon size={16} strokeWidth={1.75} className="shrink-0" />
              <span>{item.label}</span>
              {badgeCount ? (
                <span className="text-[10px] font-semibold text-[#b8860b]">{badgeCount}</span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-black/10 px-1 pt-4">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-fit items-center gap-3 rounded-full px-3 py-2 text-[13px] font-medium text-[#8d8d8d] transition hover:text-[#1a1a1a] disabled:opacity-60"
        >
          <LogOut size={16} strokeWidth={1.75} />
          <span>{loggingOut ? "Signing out…" : "Logout"}</span>
        </button>
      </div>
    </aside>
  );
}
