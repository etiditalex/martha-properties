"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Profile } from "@/lib/supabase/types";

const STORAGE_KEY = "martha-admin-sidebar-collapsed";

type AdminBadges = { inquiries: number; bookings: number };

type AdminShellContextValue = {
  configured: boolean;
  collapsed: boolean;
  mobileOpen: boolean;
  profile: Profile | null;
  badges: AdminBadges;
  setCollapsed: (value: boolean) => void;
  toggleCollapsed: () => void;
  setMobileOpen: (value: boolean) => void;
  toggleMobile: () => void;
};

const AdminShellContext = createContext<AdminShellContextValue | null>(null);

export function AdminShellProvider({
  children,
  configured,
}: {
  children: React.ReactNode;
  configured: boolean;
}) {
  const [collapsed, setCollapsedState] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [badges, setBadges] = useState<AdminBadges>({ inquiries: 0, bookings: 0 });

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "true" || stored === "false") {
        setCollapsedState(stored === "true");
      }
    } catch {
      // ignore storage errors
    }
    setReady(true);
  }, []);

  const setCollapsed = useCallback((value: boolean) => {
    setCollapsedState(value);
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed(!collapsed);
  }, [collapsed, setCollapsed]);

  const toggleMobile = useCallback(() => {
    setMobileOpen((open) => !open);
  }, []);

  useEffect(() => {
    if (!configured && !isSupabaseConfigured()) return;
    let cancelled = false;
    const supabase = createClient();

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        setProfile(null);
        return;
      }

      const { data: prof } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (cancelled) return;
      if (prof) {
        setProfile(prof as Profile);
      } else {
        setProfile({
          id: user.id,
          email: user.email ?? null,
          full_name: (user.user_metadata?.full_name as string) || null,
          avatar_url: null,
          role: "admin",
        });
      }

      const [{ count: inquiries }, { count: bookings }] = await Promise.all([
        supabase.from("inquiries").select("*", { count: "exact", head: true }).eq("status", "new"),
        supabase.from("bookings").select("*", { count: "exact", head: true }).eq("status", "new"),
      ]);
      if (!cancelled) setBadges({ inquiries: inquiries || 0, bookings: bookings || 0 });
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [configured]);

  const value = useMemo(
    () => ({
      configured,
      collapsed: ready ? collapsed : false,
      mobileOpen,
      profile,
      badges,
      setCollapsed,
      toggleCollapsed,
      setMobileOpen,
      toggleMobile,
    }),
    [configured, collapsed, mobileOpen, profile, badges, ready, setCollapsed, toggleCollapsed, toggleMobile]
  );

  return <AdminShellContext.Provider value={value}>{children}</AdminShellContext.Provider>;
}

export function useAdminShell() {
  const context = useContext(AdminShellContext);
  if (!context) {
    throw new Error("useAdminShell must be used within AdminShellProvider");
  }
  return context;
}
