"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bell, ChevronDown, Menu, MoreHorizontal, Receipt, Search, Wallet } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import ActivityChart from "@/components/admin/ActivityChart";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Booking, Inquiry, ListingRow } from "@/lib/supabase/types";
import { cn, parsePriceAmount } from "@/lib/admin/utils";
import { adminPath } from "@/lib/admin/path";
import { useAdminShell } from "@/components/admin/AdminShellContext";

type RangeMode = "5y" | "12m";

type ActivityRow = {
  id: string;
  name: string;
  email: string;
  kind: string;
  detail: string;
  status: string;
  created_at: string;
};

const AVATAR_COLORS = ["#e7d7a8", "#d9d3cb", "#c9d7c4", "#e6d5c3", "#d5d8e6", "#ead4d4"];

function greetingForHour(hour: number) {
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function formatKes(amount: number) {
  return `KES ${Math.round(amount).toLocaleString("en-KE")}`;
}

function listingValue(listing: ListingRow) {
  if (listing.price_kes) return listing.price_kes;
  return parsePriceAmount(listing.price) ?? 0;
}

function listingDeposit(listing: ListingRow) {
  return parsePriceAmount(listing.deposit) ?? 0;
}

function listingPriceLabel(listing: ListingRow) {
  if (listing.price) return listing.price;
  if (listing.price_kes) return formatKes(listing.price_kes);
  return "Price on request";
}

function weekWindowSum(listings: ListingRow[], startDaysAgo: number, endDaysAgo: number, pick: (listing: ListingRow) => number) {
  const now = Date.now();
  const start = now - endDaysAgo * 86400000;
  const end = now - startDaysAgo * 86400000;
  return listings.reduce((sum, listing) => {
    const time = new Date(listing.created_at).getTime();
    if (Number.isNaN(time) || time < start || time >= end) return sum;
    return sum + pick(listing);
  }, 0);
}

function formatDelta(current: number, previous: number) {
  if (previous === 0) {
    return { text: current > 0 ? "+100%" : "0%", up: true };
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  return { text: `${pct > 0 ? "+" : ""}${pct}%`, up: pct >= 0 };
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function avatarColor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash + char.charCodeAt(0)) % AVATAR_COLORS.length;
  return AVATAR_COLORS[hash];
}

function statusClass(status: string) {
  if (status === "new") return "bg-[#e7f3ea] text-[#2f8a55]";
  if (status === "confirmed" || status === "responded") return "bg-[#ececee] text-[#6a6a6a]";
  if (status === "cancelled" || status === "archived") return "bg-[#fde8e8] text-[#b42318]";
  if (status === "contacted" || status === "read") return "bg-[#f3ead2] text-[#8a6a10]";
  return "bg-[#ececee] text-[#6a6a6a]";
}

function offerLabel(listing: ListingRow) {
  const age = Date.now() - new Date(listing.created_at).getTime();
  if (!Number.isNaN(age) && age < 1000 * 60 * 60 * 24 * 45) return "New Listing";
  if (listing.status === "available") return "Available";
  if (listing.status === "reserved") return "Reserved";
  return "Sold";
}

function buildSeries(inquiries: Inquiry[], bookings: Booking[], mode: RangeMode) {
  const now = new Date();
  if (mode === "5y") {
    const endYear = now.getFullYear();
    const years = [0, 1, 2, 3, 4].map((offset) => endYear - 4 + offset);
    return {
      labels: years.map(String),
      inquiries: years.map(
        (year) => inquiries.filter((row) => new Date(row.created_at).getFullYear() === year).length
      ),
      bookings: years.map(
        (year) => bookings.filter((row) => new Date(row.created_at).getFullYear() === year).length
      ),
    };
  }

  const labels: string[] = [];
  const inquiryCounts: number[] = [];
  const bookingCounts: number[] = [];
  for (let index = 11; index >= 0; index--) {
    const month = new Date(now.getFullYear(), now.getMonth() - index, 1);
    labels.push(month.toLocaleString("en-GB", { month: "short" }));
    inquiryCounts.push(
      inquiries.filter((row) => {
        const date = new Date(row.created_at);
        return date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth();
      }).length
    );
    bookingCounts.push(
      bookings.filter((row) => {
        const date = new Date(row.created_at);
        return date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth();
      }).length
    );
  }
  return { labels, inquiries: inquiryCounts, bookings: bookingCounts };
}

function MetricCard({
  title,
  value,
  delta,
  icon: Icon,
  tone,
  href,
}: {
  title: string;
  value: string;
  delta: { text: string; up: boolean };
  icon: typeof Wallet;
  tone: "sand" | "gold";
  href: string;
}) {
  return (
    <div className={cn("rounded-[20px] px-4 py-4 sm:px-5", tone === "sand" ? "bg-[#f3f2f0]" : "bg-[#f3ead2]")}>
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-xs font-medium text-[#6f6f6f]">
          <Icon size={14} strokeWidth={1.75} />
          {title}
        </p>
        <Link href={href} aria-label={`${title} details`} className="text-[#b0b0b0] hover:text-[#1a1a1a]">
          <MoreHorizontal size={16} />
        </Link>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-[26px] font-bold leading-none tracking-tight text-[#1a1a1a] sm:text-[28px]">{value}</p>
        <span
          className={cn(
            "mb-0.5 shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold",
            delta.up ? "bg-[#e5f6ea] text-[#1c9d57]" : "bg-[#fde8e8] text-[#d14343]"
          )}
        >
          {delta.text}
        </span>
      </div>
      <p className="mt-2 text-right text-[11px] text-[#9a9a9a]">From the last week</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { toggleMobile, profile, badges } = useAdminShell();
  const [listings, setListings] = useState<ListingRow[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState("Good Morning");
  const [range, setRange] = useState<RangeMode>("5y");
  const [rangeOpen, setRangeOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setGreeting(greetingForHour(new Date().getHours()));
  }, []);

  useEffect(() => {
    async function load() {
      if (!isSupabaseConfigured()) {
        setLoading(false);
        return;
      }
      const supabase = createClient();
      const [{ data: listingRows }, { data: inquiryRows }, { data: bookingRows }] = await Promise.all([
        supabase.from("listings").select("*").order("created_at", { ascending: false }).order("id", { ascending: false }),
        supabase.from("inquiries").select("*").order("created_at", { ascending: false }),
        supabase.from("bookings").select("*").order("created_at", { ascending: false }),
      ]);
      setListings((listingRows as ListingRow[]) || []);
      setInquiries((inquiryRows as Inquiry[]) || []);
      setBookings((bookingRows as Booking[]) || []);
      setLoading(false);
    }
    load();
  }, []);

  const displayName = profile?.full_name || profile?.email?.split("@")[0] || "";
  const portfolio = listings.reduce((sum, listing) => sum + listingValue(listing), 0);
  const deposits = listings.reduce((sum, listing) => sum + listingDeposit(listing), 0);
  const portfolioDelta = formatDelta(
    weekWindowSum(listings, 0, 7, listingValue),
    weekWindowSum(listings, 7, 14, listingValue)
  );
  const depositDelta = formatDelta(
    weekWindowSum(listings, 0, 7, listingDeposit),
    weekWindowSum(listings, 7, 14, listingDeposit)
  );
  const series = useMemo(() => buildSeries(inquiries, bookings, range), [inquiries, bookings, range]);
  const featured = listings.slice(0, 2);
  const areas = Array.from(new Set(listings.map((listing) => listing.location).filter(Boolean))).slice(0, 3);
  const alerts = badges.inquiries + badges.bookings;

  const activity = useMemo<ActivityRow[]>(() => {
    const rows: ActivityRow[] = [
      ...bookings.map((booking) => ({
        id: `booking-${booking.id}`,
        name: booking.name,
        email: booking.email,
        kind: "Viewing",
        detail: booking.property_name || "Viewing request",
        status: booking.status,
        created_at: booking.created_at,
      })),
      ...inquiries.map((inquiry) => ({
        id: `inquiry-${inquiry.id}`,
        name: inquiry.name,
        email: inquiry.email,
        kind: "Enquiry",
        detail: inquiry.subject || "General enquiry",
        status: inquiry.status,
        created_at: inquiry.created_at,
      })),
    ];
    return rows
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 7);
  }, [bookings, inquiries]);

  const searchResults = listings
    .filter((listing) => {
      const query = search.trim().toLowerCase();
      if (!query) return true;
      return (
        listing.title.toLowerCase().includes(query) ||
        listing.location.toLowerCase().includes(query) ||
        listing.type.toLowerCase().includes(query)
      );
    })
    .slice(0, 6);

  return (
    <AdminShell title="Dashboard" subtitle="Overview of Martha Properties listings and bookings">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleMobile}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 text-[#6b6b6b] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
          </button>
          <h1 className="truncate text-xl font-bold text-[#1a1a1a] sm:text-[22px]">
            {greeting}
            {displayName ? ` ${displayName}` : ""} <span aria-hidden>👋</span>
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((open) => !open);
                setRangeOpen(false);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 text-[#6b6b6b] transition hover:border-[#b8860b] hover:text-[#1a1a1a]"
              aria-label="Search listings"
              aria-expanded={searchOpen}
            >
              <Search size={16} />
            </button>
            {searchOpen ? (
              <div className="absolute right-0 z-30 mt-2 w-72 rounded-2xl border border-black/5 bg-white p-3 shadow-xl">
                <input
                  autoFocus
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search listings"
                  className="w-full rounded-xl bg-[#f6f5f3] px-3 py-2 text-sm text-[#1a1a1a] outline-none placeholder:text-[#a3a3a3]"
                />
                <div className="mt-2 max-h-64 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <p className="px-1 py-3 text-center text-xs text-[#9a9a9a]">No matching listings</p>
                  ) : (
                    searchResults.map((listing) => (
                      <Link
                        key={listing.id}
                        href={adminPath(`listings/${listing.id}`)}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-[#f6f5f3]"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-[#1a1a1a]">{listing.title}</span>
                          <span className="block truncate text-[11px] text-[#9a9a9a]">{listing.location}</span>
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            ) : null}
          </div>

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

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#f3ead2] border-t-[#b8860b]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <section className="xl:col-span-8 xl:col-start-1 xl:row-start-1">
            <div className="relative flex h-full min-h-[168px] items-center overflow-hidden rounded-[22px] bg-gradient-to-r from-[#171336] via-[#241d4a] to-[#312a62] px-6 py-6 sm:px-8">
              <div className="relative z-10 max-w-[230px]">
                <h2 className="text-[22px] font-semibold leading-snug text-white sm:text-[26px]">
                  Start your
                  <br />
                  story here.
                </h2>
                <Link
                  href={adminPath("listings")}
                  className="mt-4 inline-flex rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#1a1a1a] transition hover:bg-[#f3ead2]"
                >
                  Explore Now
                </Link>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/admin/explore-house.png?v=3"
                alt=""
                className="pointer-events-none absolute bottom-0 right-1 z-10 h-full w-auto max-w-[46%] object-contain object-right-bottom sm:right-4"
              />
            </div>
          </section>

          <aside className="xl:col-span-4 xl:col-start-9 xl:row-span-2 xl:row-start-1">
            <div className="flex h-full flex-col">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-[#1a1a1a]">Property List</h3>
                <Link href={adminPath("listings")} className="text-xs text-[#9a9a9a] hover:text-[#b8860b]">
                  See all listings
                </Link>
              </div>
              {featured.length === 0 ? (
                <p className="rounded-[22px] bg-[#f6f5f3] px-4 py-10 text-center text-sm text-[#9a9a9a]">
                  No listings yet
                </p>
              ) : (
                <div className="space-y-4">
                  {featured.map((listing) => (
                    <Link
                      key={listing.id}
                      href={adminPath(`listings/${listing.id}`)}
                      className="block overflow-hidden rounded-[20px] border border-black/[0.04] bg-white shadow-sm transition hover:border-[#b8860b]/40"
                    >
                      <div className="relative h-36 bg-[#f3f2f0]">
                        {listing.image ? (
                          <Image
                            src={listing.image}
                            alt={listing.title}
                            fill
                            className="object-cover"
                            sizes="360px"
                          />
                        ) : null}
                        <span className="absolute bottom-3 left-3 rounded-md bg-white/95 px-2 py-1 text-[11px] font-medium text-[#1a1a1a] shadow-sm">
                          {offerLabel(listing)}
                        </span>
                      </div>
                      <div className="px-3 py-3">
                        <p className="truncate text-sm font-semibold text-[#1a1a1a]">{listing.title}</p>
                        <p className="mt-0.5 truncate text-[12px] text-[#9a9a9a]">{listing.location}</p>
                        <p className="mt-2 text-base font-bold text-[#1a1a1a]">{listingPriceLabel(listing)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </aside>

          <section className="xl:col-span-8 xl:col-start-1 xl:row-start-2">
            <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-5">
              <div className="space-y-4 md:col-span-2">
                <MetricCard
                  title="Portfolio Value"
                  value={formatKes(portfolio)}
                  delta={portfolioDelta}
                  icon={Wallet}
                  tone="sand"
                  href={adminPath("listings")}
                />
                <MetricCard
                  title="Deposits Required"
                  value={formatKes(deposits)}
                  delta={depositDelta}
                  icon={Receipt}
                  tone="gold"
                  href={adminPath("listings")}
                />
              </div>

              <div className="flex flex-col rounded-[20px] bg-[#f7f6f4] p-4 md:col-span-3 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1a1a1a]">Enquiries & Bookings</h3>
                    <div className="mt-2 flex items-center gap-4 text-[11px] text-[#8d8d8d]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#b8860b]" />
                        Inquiries
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1a1a1a]" />
                        Bookings
                      </span>
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setRangeOpen((open) => !open);
                        setSearchOpen(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-3 py-1.5 text-[11px] text-[#6b6b6b]"
                      aria-expanded={rangeOpen}
                    >
                      {range === "5y" ? "Last 5 years" : "This year"}
                      <ChevronDown size={12} />
                    </button>
                    {rangeOpen ? (
                      <div className="absolute right-0 z-20 mt-1 w-36 overflow-hidden rounded-xl border border-black/5 bg-white py-1 shadow-lg">
                        {(
                          [
                            ["5y", "Last 5 years"],
                            ["12m", "This year"],
                          ] as const
                        ).map(([value, label]) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => {
                              setRange(value);
                              setRangeOpen(false);
                            }}
                            className={cn(
                              "block w-full px-3 py-2 text-left text-xs hover:bg-[#f6f5f3]",
                              range === value ? "font-semibold text-[#1a1a1a]" : "text-[#6b6b6b]"
                            )}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
                <div className="mt-2 min-h-[210px] flex-1">
                  <ActivityChart labels={series.labels} inquiries={series.inquiries} bookings={series.bookings} />
                </div>
              </div>
            </div>
          </section>

          <section className="xl:col-span-8 xl:col-start-1 xl:row-start-3">
            <div className="h-full rounded-[22px] bg-[#f6f5f3] p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-[#1a1a1a]">Client Activity</h3>
                <div className="flex items-center gap-3 text-xs text-[#9a9a9a]">
                  <Link href={adminPath("bookings")} className="hover:text-[#b8860b]">
                    Bookings
                  </Link>
                  <Link href={adminPath("inquiries")} className="hover:text-[#b8860b]">
                    Inquiries
                  </Link>
                </div>
              </div>

              {activity.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#9a9a9a]">No client activity yet</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left">
                    <thead>
                      <tr className="text-[12px] font-medium text-[#a3a3a3]">
                        <th className="pb-3 font-medium">Client</th>
                        <th className="pb-3 font-medium">Email</th>
                        <th className="pb-3 font-medium">Request</th>
                        <th className="pb-3 font-medium">Detail</th>
                        <th className="pb-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activity.map((row) => (
                        <tr key={row.id} className="border-t border-white/80 text-sm text-[#3a3a3a]">
                          <td className="py-3 pr-3">
                            <span className="flex items-center gap-2.5">
                              <span
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-[#1a1a1a]"
                                style={{ backgroundColor: avatarColor(row.name || "?") }}
                              >
                                {initials(row.name || "?")}
                              </span>
                              <span className="truncate font-medium text-[#1a1a1a]">{row.name}</span>
                            </span>
                          </td>
                          <td className="max-w-[180px] truncate py-3 pr-3 text-[#6b6b6b]">{row.email}</td>
                          <td className="py-3 pr-3 text-[#6b6b6b]">{row.kind}</td>
                          <td className="max-w-[180px] truncate py-3 pr-3 text-[#6b6b6b]">{row.detail}</td>
                          <td className="py-3">
                            <span
                              className={cn(
                                "inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium capitalize",
                                statusClass(row.status)
                              )}
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          <aside className="xl:col-span-4 xl:col-start-9 xl:row-start-3">
            <div className="flex h-full flex-col rounded-[22px] bg-[#f6f5f3] p-4 sm:p-5">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-[#1a1a1a]">Listings by Area</h3>
                <p className="truncate text-[11px] text-[#9a9a9a]">{areas.join(" · ") || "Kilifi County"}</p>
              </div>
              <div className="min-h-[220px] flex-1 overflow-hidden rounded-2xl bg-white">
                <iframe
                  title="Martha Properties listings around Kilifi and Malindi"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=39.45%2C-3.85%2C40.20%2C-3.05&layer=mapnik&marker=-3.6305%2C39.8499"
                  className="h-full w-full border-0"
                  loading="lazy"
                />
              </div>
            </div>
          </aside>
        </div>
      )}
    </AdminShell>
  );
}
