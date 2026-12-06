"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  const section = pathname.split("/")[1];
  const labels: Record<string, string> = {
    "for-sale": "For Sale", about: "About Us", blogs: "Blogs", contact: "Contact", booking: "Book a viewing",
  };

  return (
    <div className="public-site flex min-h-screen flex-col" data-page={pathname.split("/")[1] || "home"}>
      <Header />
      <main className="flex-1 min-w-0 w-full">
        {labels[section] && (pathname.split("/")[2] || section === "booking") && (
          <nav aria-label="Breadcrumb" className="public-crumb">
            <Link href="/">Home</Link><span aria-hidden>/</span>
            {pathname.split("/")[2] ? <Link href={`/${section}`}>{labels[section]}</Link> : <span aria-current="page">{labels[section]}</span>}
          </nav>
        )}
        {children}
      </main>
      {section !== "contact" && section !== "booking" && !["","for-sale","about","blogs"].includes(section) && (
        <Link href="/contact" className="public-enquire"><Mail size={20} /><span>Contact us</span></Link>
      )}
      <Footer />
    </div>
  );
}
