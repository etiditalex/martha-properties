"use client";

import { Bell, ExternalLink, Menu } from "lucide-react";
import Link from "next/link";
import { adminPath } from "@/lib/admin/path";
import { useAdminShell } from "./AdminShellContext";

type AdminTopBarProps = {
  title: string;
  subtitle?: string;
};

export default function AdminTopBar({ title, subtitle }: AdminTopBarProps) {
  const { toggleMobile, badges } = useAdminShell();
  const alerts = badges.inquiries + badges.bookings;

  return (
    <div className="flex items-start justify-between gap-3 px-4 pt-5 sm:px-6 sm:pt-6 lg:px-7">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={toggleMobile}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 text-[#6b6b6b] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold text-[#1a1a1a] sm:text-[22px]">{title}</h1>
          {subtitle ? <p className="truncate text-xs text-[#8d8d8d]">{subtitle}</p> : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link
          href="/"
          target="_blank"
          className="hidden items-center gap-1.5 rounded-full border border-black/10 px-3 py-2 text-xs font-medium text-[#3a3a3a] transition hover:border-[#b8860b] sm:inline-flex"
        >
          <ExternalLink size={14} />
          View site
        </Link>
        <Link
          href={adminPath("inquiries")}
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-black/10 text-[#6b6b6b] transition hover:border-[#b8860b] hover:text-[#1a1a1a]"
          aria-label="Inquiries"
        >
          <Bell size={16} />
          {alerts > 0 ? <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#b8860b]" /> : null}
        </Link>
      </div>
    </div>
  );
}
