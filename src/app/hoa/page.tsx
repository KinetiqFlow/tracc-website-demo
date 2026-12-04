"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Users, Shield, Calendar, CheckCircle2, Mail, ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { BOARD_MEMBERS, COMMITTEES } from "@/lib/seed-data";
import { useDemo } from "@/lib/store";

export default function HoaPage() {
  const { state } = useDemo();

  return (
    <PublicShell>
      {/* Hero Banner */}
      <section className="relative bg-pine-950 text-white">
        <div className="relative py-12 sm:py-16">
          <Image
            src="/images/lake-hero-wide.webp"
            alt="The Reserve at Cypress Creek lake and wooded shoreline"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-35"
          />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-sand-200">
              Self-Managed Community Governance
            </p>
            <h1 className="mt-1 text-3xl sm:text-4xl font-serif font-semibold">
              HOA Board &amp; Committees
            </h1>
            <p className="mt-3 text-stone-200 max-w-2xl text-sm sm:text-base leading-relaxed">
              The Reserve at Cypress Creek Community Association (TRACC) is proudly self-managed by
              a five-member volunteer homeowner Board of Directors—keeping assessments focused on
              neighborhood maintenance, amenities, and long-term property values.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        {/* Board of Directors */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                Current Leadership
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-stone-950 mt-0.5">
                Board of Directors
              </h2>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-pine-800 hover:underline"
            >
              <Mail className="w-4 h-4" />
              Contact the Board
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {BOARD_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="p-5 rounded-md bg-white border border-stone-200 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded bg-pine-50 text-pine-900 border border-pine-100 text-xs font-semibold">
                    {member.role}
                  </span>
                  <h3 className="mt-3 text-lg font-serif font-semibold text-stone-950">
                    {member.name}
                  </h3>
                </div>
                <p className="mt-3 text-xs text-stone-600 leading-relaxed pt-3 border-t border-stone-100">
                  {member.focus}
                </p>
              </div>
            ))}
          </div>

          <p className="text-xs text-stone-500">
            Board members are homeowner volunteers elected to staggered two-year terms at the
            November Annual Meeting. For official association correspondence, please use the{" "}
            <Link href="/contact" className="text-pine-800 underline">
              Contact page
            </Link>{" "}
            or email {state.siteSettings.hoaEmail}.
          </p>
        </section>

        {/* Governance Overview & Meeting Info */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white rounded-md border border-stone-200 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2.5 text-pine-800">
              <Shield className="w-5 h-5" />
              <h2 className="text-2xl font-serif font-semibold text-stone-950">
                HOA Responsibilities &amp; Governance
              </h2>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">
              Unlike larger subdivisions run by external management firms, TRACC operates as a
              neighbor-led association. Volunteer board and committee members steward community
              operations directly:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {[
                "Entrance monument, four hydraulic gates & call box operations",
                "Community lake, fountain, bulkhead & surface-water irrigation",
                "Seasonal neighborhood pool (May–Oct) & pool house upkeep",
                "Deed restriction stewardship & Article VII ARC reviews",
                "Annual budget, assessments & capital reserve planning",
                "Resident communications, meetings & neighborhood events",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-stone-700">
                  <CheckCircle2 className="w-4 h-4 text-pine-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 bg-pine-900 text-stone-100 rounded-md p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sand-200 text-xs font-semibold uppercase tracking-wider">
                <Calendar className="w-4 h-4" />
                Meeting Information
              </div>
              <h2 className="text-2xl font-serif font-semibold text-white">
                Quarterly &amp; Annual Meetings
              </h2>
              <p className="text-sm text-stone-300 leading-relaxed">
                The Board of Directors holds quarterly community meetings plus the Annual Meeting &amp;
                Board Election each November. Meetings are held at <strong>7:00 PM</strong> at the{" "}
                <strong>TRACC Pool House</strong> (residents are encouraged to bring a folding
                chair).
              </p>
              <div className="p-3.5 rounded bg-pine-950/60 border border-pine-700 text-xs text-sand-100">
                <div className="font-semibold text-sand-200 uppercase tracking-wider text-[10px]">
                  Next Scheduled Meeting (Demo)
                </div>
                <div className="mt-1 font-medium text-sm text-white">
                  {state.siteSettings.nextMeetingHighlight}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/calendar"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sand-200 hover:text-white"
              >
                View Community Calendar
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/documents"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sand-200 hover:text-white"
              >
                Meeting Minutes Library
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Committees */}
        <section className="space-y-6">
          <div className="flex items-center gap-2.5 text-pine-800">
            <Users className="w-5 h-5" />
            <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-stone-950">
              Neighborhood Committees
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {COMMITTEES.map((c) => (
              <div
                key={c.name}
                className="p-5 rounded-md bg-white border border-stone-200 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-base font-serif font-semibold text-stone-950">{c.name}</h3>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">{c.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-stone-100 text-xs text-stone-500">
                  <strong className="text-stone-700">Focus:</strong> {c.scope}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
