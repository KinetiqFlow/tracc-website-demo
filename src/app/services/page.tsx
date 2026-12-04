"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Radio,
  KeyRound,
  CreditCard,
  CalendarCheck,
  Hammer,
  UserCheck,
  ArrowRight,
  FileDown,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";

const SERVICES = [
  {
    slug: "gate-remote",
    title: "Request Gate Remote",
    badge: "Gate Access",
    description:
      "Request new, additional, or replacement hydraulic gate transmitters and report existing 5-digit transmitter IDs.",
    sourceLabel: "Based on Homeowner & Gate Form",
    icon: Radio,
    cta: "Start Gate Remote Request",
  },
  {
    slug: "gate-access",
    title: "Update Gate Access",
    badge: "Gate & Call Box",
    description:
      "Change your personal 4–8 digit gate code, update your call box directory listing or linked phone number, or deactivate a transmitter.",
    sourceLabel: "Based on Homeowner & Gate Form",
    icon: KeyRound,
    cta: "Start Gate Access Update",
  },
  {
    slug: "pool-card",
    title: "Request Pool Access Card",
    badge: "Pool Access",
    description:
      "Review all 27 TRACC Standard Pool Rules, complete the liability waiver & multi-homeowner signature workflow, and request a pool tag.",
    sourceLabel: "Based on 2022 Pool Access & Liability Waiver",
    icon: CreditCard,
    cta: "Start Pool Card Request",
  },
  {
    slug: "pool-reservation",
    title: "Reserve the Pool",
    badge: "2026 Policy",
    description:
      "Check sample availability, calculate rental fees ($100–$150) and the separate $200 refundable deposit, and submit a private pool event request.",
    sourceLabel: "Based on Feb 2026 Pool Reservation Form",
    icon: CalendarCheck,
    cta: "Start Pool Reservation",
  },
  {
    slug: "arc-modification",
    title: "Architectural Modification Request",
    badge: "ARC Review",
    description:
      "Submit exterior modification plans, contractor details, schedules, and supporting drawings/photos for 30-day ARC review.",
    sourceLabel: "Based on ARC Application (Rev 1)",
    icon: Hammer,
    cta: "Start ARC Application",
  },
  {
    slug: "homeowner-info",
    title: "Update Homeowner Information",
    badge: "Contact & Directory",
    description:
      "Update household phone numbers, email addresses, neighborhood communication opt-in, and separate directory publishing preferences.",
    sourceLabel: "Based on Homeowner & Gate Form",
    icon: UserCheck,
    cta: "Update Homeowner Info",
  },
];

const BLANK_PDFS = [
  {
    title: "Homeowner & Gate Access Form (Blank PDF)",
    href: "/documents/form-homeowner-gate.pdf",
  },
  {
    title: "2022 Pool Access & Liability Waiver (Blank PDF)",
    href: "/documents/form-pool-waiver.pdf",
  },
  {
    title: "February 2026 Pool Reservation Request Form (Blank PDF)",
    href: "/documents/form-pool-reservation-2026.pdf",
  },
  {
    title: "Architectural Review (ARC) Application (Blank PDF)",
    href: "/documents/form-arc-review.pdf",
  },
];

export default function ResidentServicesPage() {
  return (
    <PublicShell>
      {/* Hero Header */}
      <section className="relative bg-pine-950 text-white">
        <div className="relative py-12 sm:py-16">
          <Image
            src="/images/lake-hero-wide.webp"
            alt="The Reserve at Cypress Creek community lake"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-35"
          />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-sand-200">
              Online Resident Requests
            </p>
            <h1 className="mt-1 text-3xl sm:text-4xl font-serif font-semibold">
              Resident Services &amp; Digital Forms
            </h1>
            <p className="mt-3 text-stone-200 max-w-2xl text-sm sm:text-base leading-relaxed">
              Submit gate, pool, architectural, and homeowner update requests online from any phone
              or computer—no printing, scanning, or manual PDF emailing required. Every submission
              generates a reference number and a downloadable PDF copy for your records.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        {/* 6 Primary Digital Service Cards */}
        <section aria-labelledby="services-grid-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2
                id="services-grid-heading"
                className="text-2xl font-serif font-semibold text-stone-950"
              >
                Select a Resident Service
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                Each form includes a one-click &ldquo;Fill Sample Demo Data&rdquo; option for quick
                Board review.
              </p>
            </div>
            <Link
              href="/admin/requests"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-pine-50 hover:bg-pine-100 text-pine-900 border border-pine-200 text-xs font-semibold self-start sm:self-auto"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              View Board Request Queue (Demo)
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <div
                  key={svc.slug}
                  className="bg-white rounded-md border border-stone-200 hover:border-pine-700/50 p-6 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="w-10 h-10 rounded-md bg-pine-50 border border-pine-100 flex items-center justify-center text-pine-800">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="px-2.5 py-0.5 rounded bg-sand-100 text-sand-700 text-[11px] font-semibold">
                        {svc.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-serif font-semibold text-stone-950">{svc.title}</h3>
                    <p className="mt-2 text-sm text-stone-600 leading-relaxed">{svc.description}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-stone-100 space-y-3">
                    <div className="text-[11px] text-stone-500">{svc.sourceLabel}</div>
                    <Link
                      href={`/services/${svc.slug}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold transition-colors"
                    >
                      {svc.cta}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* How Digital Submissions Work */}
        <section className="bg-sand-50 rounded-md border border-sand-200 p-6 sm:p-8">
          <h2 className="text-lg font-serif font-semibold text-stone-950 mb-4">
            How Digital Requests Work
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-sm text-stone-700">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-pine-800 shrink-0 mt-0.5" />
              <div>
                <strong className="text-stone-950">1. Guided Online Entry:</strong> Only fields
                relevant to your request are shown, with instant rule and fee checks.
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-pine-800 shrink-0 mt-0.5" />
              <div>
                <strong className="text-stone-950">2. Reference Number &amp; PDF Copy:</strong>{" "}
                Receive an immediate reference number and optional downloadable PDF summary.
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-pine-800 shrink-0 mt-0.5" />
              <div>
                <strong className="text-stone-950">3. Board / Committee Review:</strong> All
                requests enter a centralized HOA review queue—nothing is auto-approved or
                auto-activated.
              </div>
            </div>
          </div>
        </section>

        {/* Secondary Option: Original Blank PDF Forms */}
        <section className="bg-white rounded-md border border-stone-200 p-6 space-y-4">
          <div>
            <h2 className="text-lg font-serif font-semibold text-stone-950">
              Prefer Paper Forms? Original Blank PDFs
            </h2>
            <p className="text-xs text-stone-600 mt-1">
              Homeowners who prefer printing and mailing or emailing a scanned form may still
              download the original official HOA PDFs below.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BLANK_PDFS.map((pdf) => (
              <a
                key={pdf.href}
                href={pdf.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-md bg-stone-50 hover:bg-stone-100 border border-stone-200 flex items-center justify-between gap-3 text-xs font-medium text-stone-800"
              >
                <span>{pdf.title}</span>
                <FileDown className="w-4 h-4 text-pine-800 shrink-0" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
