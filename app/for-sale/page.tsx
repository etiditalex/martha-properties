"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown, MapPin, Search } from "lucide-react";
import { type LandListing } from "@/lib/listings";
import { useLiveBlogs } from "@/lib/useLiveBlogs";
import { PageTitle, Banner } from "@/components/PublicDesign";
import { PropertyCard } from "@/components/PropertyCard";
import { useLiveListings } from "@/lib/useLiveListings";

type SearchFilters = {
  location: string;
  propertyType: string;
  plotSize: string;
  minPrice: string;
  maxPrice: string;
  status: string;
};

const defaultFilters: SearchFilters = {
  location: "all",
  propertyType: "all",
  plotSize: "all",
  minPrice: "",
  maxPrice: "",
  status: "all",
};

/* text-base on small screens avoids iOS zoom on focus; min-h 44px = touch target */
const fieldClass =
  "w-full min-h-[44px] appearance-none rounded-md border border-martha-charcoal/12 bg-white py-3 pl-3 pr-9 text-base md:text-sm text-martha-charcoal shadow-sm placeholder:text-martha-charcoal/45 focus:outline-none focus:ring-2 focus:ring-martha-warm/35 focus:border-martha-warm/40 touch-manipulation";

const selectWrapClass = "relative min-w-0 flex-1 xl:min-w-[7.5rem]";

function SelectChevron() {
  return (
    <ChevronDown
      className="pointer-events-none absolute right-2.5 top-1/2 size-[18px] -translate-y-1/2 text-martha-charcoal/45"
      aria-hidden
    />
  );
}

function parseOptionalKes(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const n = Number(String(value).replace(/,/g, "").trim());
  if (!Number.isFinite(n) || n < 0) return undefined;
  return n;
}

function filterListings(
  listings: LandListing[],
  applied: SearchFilters
): LandListing[] {
  const minKes = parseOptionalKes(applied.minPrice);
  const maxKes = parseOptionalKes(applied.maxPrice);

  return listings.filter((l) => {
    const loc = applied.location;
    if (loc !== "all" && loc !== "kenya" && l.location !== loc) {
      return false;
    }
    if (
      applied.propertyType !== "all" &&
      l.type !== applied.propertyType
    ) {
      return false;
    }
    if (applied.plotSize !== "all" && l.plotSize !== applied.plotSize) {
      return false;
    }
    if (applied.status !== "all" && (l.status || "available") !== applied.status) return false;
    if (minKes !== undefined && l.priceKes < minKes) return false;
    if (maxKes !== undefined && l.priceKes > maxKes) return false;
    return true;
  });
}

export default function ForSalePage() {
  const listings = useLiveListings();
  const { recent: recentPosts } = useLiveBlogs();
  const locationOptions = useMemo(
    () => Array.from(new Set(listings.map((l) => l.location))).sort(),
    [listings]
  );
  const plotSizeOptions = useMemo(
    () => Array.from(new Set(listings.map((l) => l.plotSize))).sort(),
    [listings]
  );
  const propertyTypes = useMemo(
    () => Array.from(new Set(listings.map((l) => l.type))).sort(),
    [listings]
  );

  const [draft, setDraft] = useState<SearchFilters>(defaultFilters);
  const [applied, setApplied] = useState<SearchFilters>(defaultFilters);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const next = {...defaultFilters};
    for (const key of Object.keys(next) as (keyof SearchFilters)[]) {
      const value = q.get(key); if (value !== null) next[key] = value;
    }
    setDraft(next); setApplied(next);
  }, []);
  const filtered = useMemo(
    () => filterListings(listings, applied),
    [listings, applied]
  );

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setApplied({ ...draft });
  }

  return (
    <>
      <PageTitle page="For Sale" title="Explore properties for sale" subtitle="Find the right land, home or investment opportunity." photo/>
      <div className="mp-container mp-page-stack">
      <div
        id="property-search"
        className="mp-filters scroll-mt-28"
      >
        <div className="mp-filter-inner">
          <motion.form
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            onSubmit={handleSearch}
            className="mp-filter-grid"
            aria-label="Search properties"
          >
            <div className={selectWrapClass}>
              <label htmlFor="fs-location" className="mp-filter-label">
                Location
              </label>
              <select
                id="fs-location"
                className={fieldClass}
                value={draft.location}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, location: e.target.value }))
                }
              >
                <option value="all">All areas</option>
                <option value="kenya">Kenya</option>
                {locationOptions.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>

            <div className={selectWrapClass}>
              <label htmlFor="fs-type" className="mp-filter-label">
                Property type
              </label>
              <select
                id="fs-type"
                className={fieldClass}
                value={draft.propertyType}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, propertyType: e.target.value }))
                }
              >
                <option value="all">All types</option>
                {propertyTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>

            <div className={selectWrapClass}>
              <label htmlFor="fs-plot" className="mp-filter-label">
                Plot size
              </label>
              <select
                id="fs-plot"
                className={fieldClass}
                value={draft.plotSize}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, plotSize: e.target.value }))
                }
              >
                <option value="all">Any plot size</option>
                {plotSizeOptions.map((ps) => (
                  <option key={ps} value={ps}>
                    {ps}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>

            <div className="relative min-w-0 flex-1 xl:min-w-[7rem]">
              <label htmlFor="fs-min" className="mp-filter-label">
                Minimum price (KES)
              </label>
              <input
                id="fs-min"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Min price (KES)"
                className={`${fieldClass} pr-3`}
                value={draft.minPrice}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, minPrice: e.target.value }))
                }
              />
            </div>

            <div className="relative min-w-0 flex-1 xl:min-w-[7rem]">
              <label htmlFor="fs-max" className="mp-filter-label">
                Maximum price (KES)
              </label>
              <input
                id="fs-max"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Max price (KES)"
                className={`${fieldClass} pr-3`}
                value={draft.maxPrice}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, maxPrice: e.target.value }))
                }
              />
            </div>

            <div className={selectWrapClass}>
              <label htmlFor="fs-status" className="mp-filter-label">
                Status
              </label>
              <select
                id="fs-status"
                className={fieldClass}
                value={draft.status}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, status: e.target.value }))
                }
              >
                <option value="all">Any status</option>
                <option value="available">Available now</option>
              </select>
              <SelectChevron />
            </div>

            <button
              type="submit"
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-md bg-martha-warm px-5 min-h-[44px] py-3 text-sm font-semibold text-martha-black shadow-sm transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-martha-warm focus-visible:ring-offset-2 focus-visible:ring-offset-martha-sand touch-manipulation xl:w-auto xl:self-stretch"
            >
              Search properties
              <Search className="size-[18px]" strokeWidth={2.25} aria-hidden />
            </button>
          </motion.form>
        </div>
      </div>

      <section className="mp-listings" aria-live="polite">
        <h2>Property listings</h2><p className="mp-listing-count">{filtered.length} matching {filtered.length === 1 ? "listing" : "listings"}</p>
        {filtered.length ? <div className="mp-property-grid">{filtered.map(listing=><PropertyCard key={listing.id} listing={listing} enquiry/>)}</div> : <div className="mp-empty"><p>No properties match your filters.</p><button className="mp-button" type="button" onClick={()=>{setDraft(defaultFilters);setApplied(defaultFilters)}}>Reset filters</button></div>}
        <p className="mp-terms">See individual property details for balance and payment terms.</p>
      </section>
      <Banner title="Don’t see what you’re looking for?" description="We have more properties and off-market opportunities." href="/contact" label="Tell us your requirements" light/>
      <section className="mp-new-blogs"><h2>New blogs</h2><div>{recentPosts.slice(0,3).map(post=><Link key={post.slug} href={"/blogs/"+post.slug}><p className="mp-kicker">{new Date(post.date+"T12:00:00").toLocaleDateString("en-KE",{day:"numeric",month:"short",year:"numeric"})}</p><p>{post.title}</p></Link>)}</div><Link className="mp-text-link" href="/blogs">View all posts →</Link></section>
      </div>
    </>
  );
}
