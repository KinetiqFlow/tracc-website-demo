"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Calendar,
  KeyRound,
  Waves,
  ClipboardCheck,
  Bell,
  Pin,
  Mail,
  Users,
  Trees,
  Info,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { useDemo } from "@/lib/store";

function formatShortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return {
    month: dt.toLocaleString("en-US", { month: "short" }).toUpperCase(),
    day: String(dt.getDate()).padStart(2, "0"),
    full: dt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
  };
}

const QUICK_RESOURCES = [
  {
    title: "Request Gate Remote",
    description: "Order new, additional, or replacement hydraulic gate transmitters online.",
    href: "/services/gate-remote",
    icon: KeyRound,
  },
  {
    title: "Update Gate Access",
    description: "Update your personal 4–8 digit gate code, call box directory, or phone link.",
    href: "/services/gate-access",
    icon: KeyRound,
  },
  {
    title: "Request Pool Access Card",
    description: "Review all 27 pool rules, sign the digital waiver, and request a pool tag.",
    href: "/services/pool-card",
    icon: Waves,
  },
  {
    title: "Reserve the Pool",
    description: "Check 2026 rules, calculate fees & deposit, and request a private reservation.",
    href: "/services/pool-reservation",
    icon: Calendar,
  },
  {
    title: "Architectural Modification (ARC)",
    description: "Submit exterior project plans, contractor details, and drawings online.",
    href: "/services/arc-modification",
    icon: ClipboardCheck,
  },
  {
    title: "Update Homeowner Info",
    description: "Update household emails, phones, and neighborhood directory preferences.",
    href: "/services/homeowner-info",
    icon: Users,
  },
];

export default function HomePage() {
  const { state } = useDemo();
  const { siteSettings } = state;

  const publishedAnnouncements = state.announcements
    .filter((a) => a.status === "published")
    .sort((a, b) => {
      if (a.important !== b.important) return a.important ? -1 : 1;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.publishedAt.localeCompare(a.publishedAt);
    })
    .slice(0, 4);

  const upcomingEvents = state.events
    .filter((e) => e.published && e.status === "scheduled")
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  return (
    <PublicShell>
      {/* Optional Live Status Highlight Bar (editable from Admin) */}
      {siteSettings.statusBannerEnabled && siteSettings.statusBannerText && (
        <div className="bg-sand-100 border-b border-sand-200 text-stone-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 text-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <Bell className="w-4 h-4 text-sand-700 shrink-0" aria-hidden="true" />
              <p className="truncate sm:whitespace-normal font-medium text-stone-900">
                {siteSettings.statusBannerText}
              </p>
            </div>
            <Link
              href="/calendar"
              className="text-xs font-semibold text-pine-800 hover:text-pine-950 whitespace-nowrap underline underline-offset-2 shrink-0"
            >
              View Calendar
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section with Authentic Entrance Monument Photography */}
      <section className="relative bg-stone-950 overflow-hidden">
        <div className="relative min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] flex items-end sm:items-center">
          <Image
            src="/images/entrance-monument.webp"
            alt="The Reserve at Cypress Creek brick and limestone entrance monument surrounded by roses and mature trees"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/55 to-stone-950/30" />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/15 backdrop-blur-sm border border-white/25 text-sand-100 text-xs font-medium tracking-wide uppercase mb-4">
                <Trees className="w-3.5 h-3.5 text-sand-200" aria-hidden="true" />
                Cypress, Texas · Gated Residential Community
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold text-white tracking-tight leading-tight">
                {siteSettings.heroTitle}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-stone-100/95 leading-relaxed max-w-xl">
                {siteSettings.heroSubtitle}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-pine-800 hover:bg-pine-700 text-white text-sm font-semibold transition-colors border border-pine-700"
                >
                  Resident Services &amp; Requests
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/documents"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white/95 hover:bg-white text-stone-950 text-sm font-semibold transition-colors"
                >
                  Documents &amp; Forms
                </Link>
                <Link
                  href="/resources"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-stone-900/70 hover:bg-stone-900/90 text-white border border-white/25 text-sm font-medium transition-colors"
                >
                  Resident Guide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brief Community Introduction + Key Facts */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                Welcome Home
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-stone-950">
                {siteSettings.welcomeHeading}
              </h2>
              <p className="text-stone-600 leading-relaxed text-base">
                {siteSettings.welcomeText}
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <div className="p-4 rounded-md bg-stone-50 border border-stone-200">
                <div className="font-serif text-2xl font-semibold text-pine-900">132</div>
                <div className="text-xs text-stone-600 mt-1">Single-Family Brick Homes</div>
              </div>
              <div className="p-4 rounded-md bg-stone-50 border border-stone-200">
                <div className="font-serif text-2xl font-semibold text-pine-900">5-Member</div>
                <div className="text-xs text-stone-600 mt-1">Volunteer Self-Managed Board</div>
              </div>
              <div className="p-4 rounded-md bg-stone-50 border border-stone-200">
                <div className="font-serif text-2xl font-semibold text-pine-900">Gated</div>
                <div className="text-xs text-stone-600 mt-1">Four Hydraulic Entrance Gates</div>
              </div>
              <div className="p-4 rounded-md bg-stone-50 border border-stone-200">
                <div className="font-serif text-2xl font-semibold text-pine-900">Preserve</div>
                <div className="text-xs text-stone-600 mt-1">Borders Little Cypress Creek</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Announcements + Upcoming Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Announcements Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-end justify-between gap-4 border-b border-stone-200 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                  Community Updates
                </p>
                <h2 className="text-2xl font-serif font-semibold text-stone-950 mt-0.5">
                  Latest Announcements
                </h2>
              </div>
              <Link
                href="/announcements"
                className="inline-flex items-center gap-1 text-sm font-medium text-pine-800 hover:text-pine-950 shrink-0"
              >
                All announcements
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {publishedAnnouncements.length === 0 ? (
              <div className="p-8 rounded-md bg-white border border-stone-200 text-center text-sm text-stone-500">
                No active announcements published. Add one from the Board Admin Portal to see it
                appear here immediately.
              </div>
            ) : (
              <div className="space-y-3.5">
                {publishedAnnouncements.map((item) => {
                  const dateInfo = formatShortDate(item.publishedAt);
                  return (
                    <article
                      key={item.id}
                      className={`p-5 rounded-md bg-white border transition-colors hover:border-pine-700/40 ${
                        item.important
                          ? "border-l-4 border-l-pine-800 border-stone-200"
                          : "border-stone-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                        <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-medium">
                          {item.category}
                        </span>
                        {item.important && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-pine-100 text-pine-900 font-semibold">
                            <Pin className="w-3 h-3" />
                            Important
                          </span>
                        )}
                        {item.isDemoData && (
                          <span className="px-2 py-0.5 rounded bg-sand-100 text-sand-700 font-medium">
                            Demo Notice
                          </span>
                        )}
                        <span className="text-stone-500 ml-auto">{dateInfo.full}</span>
                      </div>
                      <h3 className="text-lg font-serif font-semibold text-stone-950">
                        <Link
                          href={`/announcements/${item.id}`}
                          className="hover:text-pine-800 transition-colors"
                        >
                          {item.title}
                        </Link>
                      </h3>
                      <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                        {item.summary}
                      </p>
                      <div className="mt-3">
                        <Link
                          href={`/announcements/${item.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-pine-800 hover:text-pine-950"
                        >
                          Read full notice
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Events Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-end justify-between gap-4 border-b border-stone-200 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                  Neighborhood Schedule
                </p>
                <h2 className="text-2xl font-serif font-semibold text-stone-950 mt-0.5">
                  Upcoming Events
                </h2>
              </div>
              <Link
                href="/calendar"
                className="inline-flex items-center gap-1 text-sm font-medium text-pine-800 hover:text-pine-950 shrink-0"
              >
                Full calendar
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white rounded-md border border-stone-200 divide-y divide-stone-200">
              {upcomingEvents.length === 0 ? (
                <div className="p-8 text-center text-sm text-stone-500">
                  No upcoming events scheduled.
                </div>
              ) : (
                upcomingEvents.map((evt) => {
                  const dt = formatShortDate(evt.date);
                  return (
                    <div key={evt.id} className="p-4 flex gap-4 items-start">
                      <div className="w-13 shrink-0 rounded bg-pine-50 border border-pine-100 text-center py-1.5">
                        <div className="text-[10px] font-bold tracking-wider text-pine-800">
                          {dt.month}
                        </div>
                        <div className="font-serif text-lg font-bold text-pine-950 leading-tight">
                          {dt.day}
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                          <span className="text-[11px] font-medium text-sand-700">
                            {evt.category}
                          </span>
                          {evt.isDemoData && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">
                              Demo Event
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-sans font-semibold text-stone-950 leading-snug">
                          {evt.title}
                        </h3>
                        <p className="text-xs text-stone-600 mt-1">
                          {evt.startTime} – {evt.endTime} · {evt.location}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Next Meeting Highlight Card */}
            <div className="p-5 rounded-md bg-pine-900 text-stone-100 space-y-2.5">
              <div className="flex items-center gap-2 text-sand-200 text-xs font-semibold uppercase tracking-wider">
                <Calendar className="w-4 h-4" />
                Quarterly HOA Meetings
              </div>
              <p className="font-serif text-base font-medium text-white">
                {siteSettings.nextMeetingHighlight}
              </p>
              <p className="text-xs text-stone-300 leading-relaxed">
                Homeowners are welcome at all quarterly and annual meetings. Bring a folding chair
                and join the conversation.
              </p>
              <Link
                href="/hoa"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sand-200 hover:text-white pt-1"
              >
                Board &amp; Governance Info
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick-Access Resident Resources */}
      <section className="bg-white border-y border-stone-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                Online Resident Services
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-stone-950 mt-0.5">
                Submit Resident Requests Online
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1 text-sm font-medium text-pine-800 hover:text-pine-950"
            >
              All 6 digital services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {QUICK_RESOURCES.map((res) => {
              const Icon = res.icon;
              return (
                <Link
                  key={res.title}
                  href={res.href}
                  className="group p-5 rounded-md bg-stone-50 hover:bg-pine-50/60 border border-stone-200 hover:border-pine-700/40 transition-colors flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-md bg-white border border-stone-200 group-hover:border-pine-200 flex items-center justify-center shrink-0 text-pine-800">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-serif font-semibold text-stone-950 group-hover:text-pine-900">
                      {res.title}
                    </h3>
                    <p className="text-sm text-stone-600 mt-1 leading-relaxed">
                      {res.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Authentic Community Amenities Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
            Around the Neighborhood
          </p>
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-stone-950 mt-0.5">
            Community Amenities &amp; Grounds
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-md border border-stone-200 overflow-hidden flex flex-col">
            <div className="relative h-52 bg-stone-200">
              <Image
                src="/images/lake-fountain.webp"
                alt="The Reserve at Cypress Creek community lake with fountain and tall pine trees"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-lg font-serif font-semibold text-stone-950">
                Community Lake &amp; Preserve
              </h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed flex-1">
                Our tranquil neighborhood lake with its central fountain and wooded shoreline sits
                beside the Little Cypress Creek Nature Preserve.
              </p>
              <Link
                href="/resources#maps"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-pine-800 hover:text-pine-950"
              >
                View neighborhood maps
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-md border border-stone-200 overflow-hidden flex flex-col">
            <div className="relative h-52 bg-stone-200">
              <Image
                src="/images/pool-area.webp"
                alt="The Reserve at Cypress Creek community pool and wooded surround"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-lg font-serif font-semibold text-stone-950">
                Neighborhood Pool &amp; Pool House
              </h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed flex-1">
                Open May through October for residents in good standing, with private resident
                reservation options and our Little Free Library (#129906) at the gate.
              </p>
              <Link
                href="/resources#pool"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-pine-800 hover:text-pine-950"
              >
                Pool rules &amp; reservations
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-md border border-stone-200 overflow-hidden flex flex-col">
            <div className="relative h-52 bg-stone-200">
              <Image
                src="/images/front-gate.webp"
                alt="The Reserve at Cypress Creek hydraulic entrance gates"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-lg font-serif font-semibold text-stone-950">
                Gated Single-Entry Access
              </h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed flex-1">
                A single entrance and exit protected by four 1,800-lb hydraulic gates, resident
                clickers, private codes, and an electronic visitor call box.
              </p>
              <Link
                href="/resources#gate"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-pine-800 hover:text-pine-950"
              >
                Gate access guide
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOA Contact Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
        <div className="rounded-md bg-sand-50 border border-sand-200 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-sand-700 text-xs font-semibold uppercase tracking-wider">
              <Users className="w-4 h-4" />
              Volunteer HOA Support
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-semibold text-stone-950">
              Have a question for the Board or a Committee?
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Reach out for architectural review guidance, gate clicker or call box updates, pool
              reservations, common-area maintenance, or volunteering with a neighborhood committee.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-semibold transition-colors"
            >
              <Mail className="w-4 h-4" />
              Contact the HOA
            </Link>
            <Link
              href="/hoa"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 text-sm font-medium transition-colors"
            >
              <Info className="w-4 h-4" />
              Board &amp; Committees
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
