"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Mail, MapPin, ShieldCheck } from "lucide-react";
import { useDemo } from "@/lib/store";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Resident Services" },
  { href: "/resources", label: "Resources" },
  { href: "/announcements", label: "Announcements" },
  { href: "/calendar", label: "Calendar" },
  { href: "/hoa", label: "HOA & Board" },
  { href: "/documents", label: "Documents" },
  { href: "/contact", label: "Contact" },
];

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { state } = useDemo();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Main Public Header */}
      <header className="bg-white border-b border-stone-200 relative lg:sticky lg:top-[45px] z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
            <Link
              href="/"
              className="flex items-center gap-3 group min-w-0"
              aria-label="The Reserve at Cypress Creek Home"
            >
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-full overflow-hidden border border-stone-200 bg-white">
                <Image
                  src="/images/logo.webp"
                  alt="The Reserve at Cypress Creek official seal"
                  fill
                  sizes="56px"
                  className="object-contain p-0.5"
                  priority
                />
              </div>
              <div className="min-w-0">
                <div className="font-serif font-semibold text-base sm:text-lg text-stone-950 leading-tight truncate group-hover:text-pine-800 transition-colors">
                  The Reserve at Cypress Creek
                </div>
                <div className="text-xs text-stone-500 hidden sm:block">
                  Community Association · Cypress, Texas
                </div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive(link.href)
                      ? "bg-pine-50 text-pine-900 font-semibold"
                      : "text-stone-700 hover:text-pine-900 hover:bg-stone-100"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-md text-stone-700 hover:bg-stone-100 cursor-pointer"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-md text-sm font-medium ${
                  isActive(link.href)
                    ? "bg-pine-50 text-pine-900 font-semibold"
                    : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Consistent Community Footer */}
      <footer className="bg-stone-950 text-stone-300 border-t border-stone-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-stone-800">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="relative w-14 h-14 shrink-0 rounded-full overflow-hidden border border-stone-700 bg-black">
                  <Image
                    src="/images/logo-reversed.webp"
                    alt="The Reserve at Cypress Creek reversed seal"
                    fill
                    sizes="56px"
                    className="object-contain p-0.5"
                  />
                </div>
                <div>
                  <div className="font-serif text-base font-semibold text-white">
                    The Reserve at Cypress Creek
                  </div>
                  <div className="text-xs text-stone-400">
                    Community Association (TRACC)
                  </div>
                </div>
              </div>
              <p className="text-sm text-stone-400 leading-relaxed max-w-md">
                A self-managed, gated community of 132 single-family homes nestled among mature oaks
                and pines along the Little Cypress Creek Nature Preserve in Cypress, Texas.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <h3 className="text-xs font-sans font-semibold uppercase tracking-wider text-sand-500">
                Resident Links
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/services" className="hover:text-white transition-colors">
                    Resident Services &amp; Digital Forms
                  </Link>
                </li>
                <li>
                  <Link href="/resources" className="hover:text-white transition-colors">
                    Gate &amp; Pool Resources
                  </Link>
                </li>
                <li>
                  <Link href="/announcements" className="hover:text-white transition-colors">
                    Community Announcements
                  </Link>
                </li>
                <li>
                  <Link href="/calendar" className="hover:text-white transition-colors">
                    Community Calendar
                  </Link>
                </li>
                <li>
                  <Link href="/documents" className="hover:text-white transition-colors">
                    Documents &amp; Forms
                  </Link>
                </li>
                <li>
                  <Link href="/hoa" className="hover:text-white transition-colors">
                    HOA Board &amp; Committees
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-xs font-sans font-semibold uppercase tracking-wider text-sand-500">
                Association Contact
              </h3>
              <ul className="space-y-2.5 text-sm text-stone-300">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-sand-500 mt-0.5 shrink-0" />
                  <span>Cypress, Texas 77429 · Harris County Precinct 4</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-sand-500 shrink-0" />
                  <span>General HOA: {state.siteSettings.hoaEmail}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-sand-500 shrink-0" />
                  <span>ARC / Title Transfer: {state.siteSettings.arcEmail}</span>
                </li>
              </ul>
              <div className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sand-200 hover:text-white underline underline-offset-4"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Open Board Administration Portal (Demo)
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-stone-400">
            <p>
              © {new Date().getFullYear()} The Reserve at Cypress Creek Community Association
              (TRACC). Interactive Modernization Prototype.
            </p>
            <p className="text-stone-500">
              Proof of concept only — not an approved production site. No real emails are sent.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
