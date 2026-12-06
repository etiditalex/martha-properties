"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AdminTopBar from "./AdminTopBar";
import { useAdminShell } from "./AdminShellContext";
import { adminPath } from "@/lib/admin/path";

type AdminShellProps = {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
};

export default function AdminShell({ children, title, subtitle }: AdminShellProps) {
  const pathname = usePathname();
  const { mobileOpen, setMobileOpen, configured } = useAdminShell();
  const isDashboard = pathname === adminPath();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  return (
    <div className="min-h-screen bg-white">
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-30 bg-black/45 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <div className="flex h-dvh overflow-hidden bg-white">
        <AdminSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          {isDashboard ? null : <AdminTopBar title={title} subtitle={subtitle} />}

          <main
            className={
              isDashboard
                ? "flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7"
                : "flex-1 overflow-y-auto px-4 pb-6 sm:px-6 lg:px-7"
            }
          >
            {!configured ? (
              <div className="mb-4 rounded-2xl border border-[#b8860b]/40 bg-[#f3ead2] px-4 py-3 text-sm text-[#1a1a1a]">
                Supabase is not connected on this deployment. In Vercel, set{" "}
                <span className="font-semibold">NEXT_PUBLIC_SUPABASE_URL</span> and{" "}
                <span className="font-semibold">NEXT_PUBLIC_SUPABASE_ANON_KEY</span> for Production, then redeploy.
              </div>
            ) : null}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
