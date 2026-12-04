"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  KeyRound,
  Waves,
  Wrench,
  Map,
  ClipboardCheck,
  HelpCircle,
  FileDown,
  ExternalLink,
  BookOpen,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  X,
  ZoomIn,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { useDemo } from "@/lib/store";

const UTILITIES = [
  {
    category: "Security Patrol",
    provider: "Harris County Constable Precinct 4",
    phone: "281-376-3472 (Non-Emergency)",
    details: "24-hour patrol coverage. Residents may submit Vacation Watch requests online.",
    link: "https://www.constablepct4.com/",
    linkLabel: "Constable Pct. 4 Website",
  },
  {
    category: "Garbage & Recycling",
    provider: "Best Trash (via NW Harris Co MUD #5)",
    phone: "281-313-2378",
    details: "Curbside pickup every Tuesday and Friday. Holiday pickups shift to the next scheduled collection day.",
  },
  {
    category: "Water & Sewer",
    provider: "NW Harris County MUD #5",
    phone: "281-290-6500",
    details: "Water, sewer, and municipal utility billing (includes Best Trash service).",
  },
  {
    category: "Natural Gas",
    provider: "CenterPoint Energy",
    phone: "713-659-2111",
    details: "Natural gas service and outage/odor reporting.",
  },
  {
    category: "Electric Service",
    provider: "Reliant Energy / Texas Power to Choose",
    phone: "713-207-7777 (Reliant)",
    details: "Residents in the Cypress area may choose among Texas retail electric providers.",
  },
  {
    category: "Internet / Cable / Phone",
    provider: "AT&T & Xfinity",
    phone: "AT&T: 1-800-585-7928 · Xfinity: 713-341-1000",
    details: "Primary fiber, broadband internet, and cable television providers serving the subdivision.",
  },
  {
    category: "Postal Service",
    provider: "USPS Spring Cypress Post Office",
    phone: "281-373-9125",
    details: "Local mail delivery and package pickup station serving Cypress 77429.",
  },
  {
    category: "Home Alarm Monitoring",
    provider: "ADT (Common Local Option)",
    phone: "1-800-238-2455",
    details: "Residents may select any licensed alarm monitoring provider.",
  },
];

const MAPS = [
  {
    title: "Neighborhood Google Map",
    description: "Interactive street location of The Reserve at Cypress Creek in Cypress, TX.",
    image: "/images/map-google.webp",
    externalUrl: "https://maps.google.com/?q=The+Reserve+at+Cypress+Creek+Cypress+TX",
    externalLabel: "Open in Google Maps",
  },
  {
    title: "Directions Map",
    description: "Driving overview from US-290 and Spring Cypress Rd into the community.",
    image: "/images/map-directions.webp",
  },
  {
    title: "The Reserve Subdivision Plat",
    description: "Official lot layout and street overview for all 132 residential properties.",
    image: "/images/map-plat.webp",
  },
  {
    title: "Houston TranStar Traffic Map",
    description: "Real-time Greater Houston & US-290 corridor traffic conditions.",
    image: "/images/map-transtar.webp",
    externalUrl: "https://traffic.houstontranstar.org/",
    externalLabel: "Open Houston TranStar",
  },
  {
    title: "Hurricane Evacuation Planning",
    description: "Harris County regional evacuation routes and emergency preparedness zones.",
    image: "/images/map-hurricane.webp",
    externalUrl: "https://www.readyharris.org/",
    externalLabel: "ReadyHarris Preparedness",
  },
];

const LOCAL_LINKS = [
  {
    group: "Schools (Cy-Fair ISD)",
    items: [
      { label: "Cypress-Fairbanks ISD (CFISD)", url: "https://www.cfisd.net/" },
      { label: "Black Elementary School", url: "https://black.cfisd.net/" },
      { label: "Goodson Middle School", url: "https://goodson.cfisd.net/" },
      { label: "Cypress Woods High School", url: "https://cywoods.cfisd.net/" },
      { label: "Cy-Fair High School", url: "https://cyfair.cfisd.net/" },
      { label: "Lone Star College – CyFair", url: "https://www.lonestar.edu/cyfair.htm" },
    ],
  },
  {
    group: "Government & Civic",
    items: [
      { label: "Harris County Precinct 4", url: "https://www.hcp4.net/" },
      { label: "Cy-Fair Houston Chamber of Commerce", url: "https://www.cyfairchamber.com/" },
      { label: "Harris County Public Library – NW Branch", url: "https://hcpl.net/" },
      { label: "Texas Voter Information", url: "https://www.votetexas.gov/" },
    ],
  },
  {
    group: "Healthcare & Hospitals",
    items: [
      { label: "Houston Methodist Willowbrook Hospital", url: "https://www.houstonmethodist.org/locations/willowbrook/" },
      { label: "HCA Houston Healthcare North Cypress", url: "https://www.hcahoustonhealthcare.com/locations/north-cypress" },
      { label: "HCA Houston Healthcare Tomball", url: "https://www.hcahoustonhealthcare.com/locations/tomball" },
    ],
  },
  {
    group: "Nature & Recreation",
    items: [
      { label: "Little Cypress Creek Preserve (Bayou Land Conservancy)", url: "https://www.bayoulandconservancy.org/" },
      { label: "YMCA at Cypress Creek", url: "https://ymcahouston.org/" },
      { label: "Cy-Fair Sports Association", url: "https://www.cy-fairsports.org/" },
    ],
  },
];

const FAQS = [
  {
    q: "How do I request a gate clicker, private entry code, or call box update?",
    a: "Download and complete the Homeowner Gate Access & Directory Form from the Documents & Forms library, then submit it to the HOA Board. For security, gate codes are never published online.",
  },
  {
    q: "When is trash and recycling collected?",
    a: "Best Trash collects every Tuesday and Friday (billed through NW Harris County MUD #5). When a major holiday falls on a pickup day, service moves to the next scheduled pickup day.",
  },
  {
    q: "How do I activate my magnetic pool tag or reserve the pool for a private gathering?",
    a: "Submit the Pool Access & Liability Waiver Form to verify eligibility (assessments paid in good standing). To reserve the pool during the May–October season ($100 for 2 hours, $150 for 3 hours), submit the Pool Reservation Request Form.",
  },
  {
    q: "Which exterior home projects require Architectural Review Committee (ARC) approval?",
    a: "Under Article VII of the Deed Restrictions, exterior changes including roofing, fencing, exterior paint color changes, patios, pools, sheds, and structural additions require prior ARC review and approval.",
  },
  {
    q: "Who manages The Reserve at Cypress Creek?",
    a: "TRACC is proudly self-managed by a five-member volunteer homeowner HOA Board elected by residents—there is no outside property management company.",
  },
];

export default function ResourcesPage() {
  const { state } = useDemo();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [zoomedMap, setZoomedMap] = useState<(typeof MAPS)[number] | null>(null);

  const publicForms = state.documents.filter(
    (d) => !d.archived && d.visibility === "public" && d.fileUrl
  );

  return (
    <PublicShell>
      {/* Page Banner */}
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
              Homeowner &amp; Resident Guide
            </p>
            <h1 className="mt-1 text-3xl sm:text-4xl font-serif font-semibold">
              Resident Resources
            </h1>
            <p className="mt-3 text-stone-200 max-w-2xl text-sm sm:text-base leading-relaxed">
              Essential neighborhood information for gate access, pool season rules, utilities,
              architectural requests, subdivision maps, and local Cypress services.
            </p>

            {/* Section Anchor Pills */}
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                { id: "gate", label: "Gate Access" },
                { id: "pool", label: "Pool & Reservations" },
                { id: "utilities", label: "Utilities & Services" },
                { id: "maps", label: "Neighborhood Maps" },
                { id: "arc", label: "Architectural (ARC)" },
                { id: "forms", label: "Forms" },
                { id: "faq", label: "FAQs" },
                { id: "local", label: "Local Links" },
              ].map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-medium text-white transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        {/* 1. Gate Access */}
        <section id="gate" className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2.5 text-pine-800">
              <KeyRound className="w-5 h-5" />
              <h2 className="text-2xl font-serif font-semibold text-stone-950">Gate Access</h2>
            </div>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              The Reserve at Cypress Creek features a single controlled entrance and exit protected
              by four 1,800-lb hydraulic gates. Gates remain closed 24/7 except during scheduled
              Cy-Fair ISD school bus entry windows (school year and summer schedules).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              <div className="p-4 rounded-md bg-white border border-stone-200">
                <h3 className="font-sans text-sm font-semibold text-stone-950">
                  1. Remote Clickers
                </h3>
                <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                  Up to 2 remote clickers per household; additional clickers may be purchased through
                  the HOA. Replace batteries annually for reliable range.
                </p>
              </div>
              <div className="p-4 rounded-md bg-white border border-stone-200">
                <h3 className="font-sans text-sm font-semibold text-stone-950">
                  2. Private Entry Code
                </h3>
                <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                  Each household may register a private 4–8 digit keypad code through the HOA Gate
                  Committee.
                </p>
              </div>
              <div className="p-4 rounded-md bg-white border border-stone-200">
                <h3 className="font-sans text-sm font-semibold text-stone-950">
                  3. Visitor Call Box
                </h3>
                <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                  Guests look up your name or dial your 3-digit directory code; answer and press{" "}
                  <strong>9</strong> on your phone to open the gate.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/services/gate-remote"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold transition-colors"
              >
                Request Gate Remote Online
              </Link>
              <Link
                href="/services/gate-access"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-50 hover:bg-pine-100 text-pine-900 border border-pine-200 text-xs font-semibold transition-colors"
              >
                Update Gate Code / Call Box
              </Link>
              <a
                href="/documents/form-homeowner-gate.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 text-xs font-medium transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                Blank PDF
              </a>
            </div>
            <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Security Notice:</strong> Gate access codes, clicker programming details,
                and resident directory numbers are never published on the public website. Submit the{" "}
                <Link href="/documents" className="underline font-semibold">
                  Homeowner Gate Access Form
                </Link>{" "}
                for updates.
              </span>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative h-64 sm:h-72 rounded-md overflow-hidden border border-stone-200 bg-stone-200">
              <Image
                src="/images/front-gate.webp"
                alt="Hydraulic entrance gates at The Reserve at Cypress Creek"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <hr className="border-stone-200" />

        {/* 2. Pool Access & Reservations */}
        <section id="pool" className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2.5 text-pine-800">
              <Waves className="w-5 h-5" />
              <h2 className="text-2xl font-serif font-semibold text-stone-950">
                Pool Access &amp; Reservations
              </h2>
            </div>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Our neighborhood pool is open <strong>May through October</strong>, seven days a week,
              for residents in good standing (current on HOA assessments). There are no lifeguards on
              duty—all residents and guests swim at their own risk.
            </p>
            <ul className="space-y-2 text-sm text-stone-700 list-disc pl-5">
              <li>
                <strong>Electronic Magnetic Pool Tag:</strong> Required for entry. Up to{" "}
                <strong>4 guests per household</strong> permitted.
              </li>
              <li>
                <strong>Weekly Maintenance:</strong> Pool contractor vacuums{" "}
                <strong>Monday, Wednesday, and Friday (~12:00 PM – 2:00 PM)</strong>. Swimmers are
                asked to exit temporarily during cleaning or water-shocking closures.
              </li>
              <li>
                <strong>Private Pool Reservations:</strong> 2-hour minimum (<strong>$100</strong>),
                3-hour maximum (<strong>$150</strong>). Limited to 1 rental per weekend (Fri–Sun)
                and 2 non-consecutive rentals per week. No rentals on major holidays.
              </li>
            </ul>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link
                href="/services/pool-card"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold transition-colors"
              >
                Request Pool Access Card Online
              </Link>
              <Link
                href="/services/pool-reservation"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-50 hover:bg-pine-100 text-pine-900 border border-pine-200 text-xs font-semibold transition-colors"
              >
                Reserve the Pool Online
              </Link>
              <a
                href="/documents/form-pool-waiver.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 text-xs font-medium transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                2022 Waiver PDF
              </a>
              <a
                href="/documents/form-pool-reservation-2026.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 text-xs font-medium transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                2026 Reservation PDF
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="relative h-52 rounded-md overflow-hidden border border-stone-200 bg-stone-200">
              <Image
                src="/images/pool-view.webp"
                alt="The Reserve at Cypress Creek community swimming pool"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <div className="p-4 rounded-md bg-sand-50 border border-sand-200 flex items-start gap-3.5">
              <div className="relative w-16 h-16 rounded overflow-hidden shrink-0 border border-sand-200">
                <Image
                  src="/images/little-free-library.webp"
                  alt="TRACC Little Free Library Charter 129906 near pool house"
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-sand-700">
                  <BookOpen className="w-3.5 h-3.5" />
                  Little Free Library · Charter #129906
                </div>
                <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                  Located near the front gate of the pool house (established July 25, 2021). Take a
                  book, leave a book!
                </p>
              </div>
            </div>
          </div>
        </section>

        <hr className="border-stone-200" />

        {/* 3. Utilities & Services */}
        <section id="utilities" className="scroll-mt-32 space-y-5">
          <div className="flex items-center gap-2.5 text-pine-800">
            <Wrench className="w-5 h-5" />
            <h2 className="text-2xl font-serif font-semibold text-stone-950">
              Utilities &amp; Services
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {UTILITIES.map((u) => (
              <div
                key={u.category}
                className="p-4 rounded-md bg-white border border-stone-200 flex flex-col justify-between"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-sand-700">
                    {u.category}
                  </div>
                  <h3 className="mt-1 text-sm font-sans font-semibold text-stone-950">
                    {u.provider}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-pine-800">{u.phone}</p>
                  <p className="mt-2 text-xs text-stone-600 leading-relaxed">{u.details}</p>
                </div>
                {u.link && (
                  <a
                    href={u.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-pine-800 hover:underline"
                  >
                    {u.linkLabel}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        <hr className="border-stone-200" />

        {/* 4. Neighborhood & Area Maps */}
        <section id="maps" className="scroll-mt-32 space-y-5">
          <div>
            <div className="flex items-center gap-2.5 text-pine-800">
              <Map className="w-5 h-5" />
              <h2 className="text-2xl font-serif font-semibold text-stone-950">
                Neighborhood &amp; Area Maps
              </h2>
            </div>
            <p className="mt-1.5 text-sm text-stone-600">
              Click any map preview to enlarge, or open live traffic and preparedness portals.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {MAPS.map((m) => (
              <div
                key={m.title}
                className="bg-white rounded-md border border-stone-200 overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setZoomedMap(m)}
                  className="relative h-44 bg-stone-100 group cursor-pointer text-left"
                  aria-label={`Enlarge ${m.title}`}
                >
                  <Image
                    src={m.image}
                    alt={m.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-[1.02] transition-transform"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-stone-950/75 text-white text-[11px] font-medium">
                    <ZoomIn className="w-3 h-3" />
                    Preview
                  </span>
                </button>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-base font-serif font-semibold text-stone-950">{m.title}</h3>
                  <p className="mt-1 text-xs text-stone-600 leading-relaxed flex-1">
                    {m.description}
                  </p>
                  {m.externalUrl && (
                    <a
                      href={m.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-pine-800 hover:underline"
                    >
                      {m.externalLabel}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <hr className="border-stone-200" />

        {/* 5. Architectural Modification Requests */}
        <section id="arc" className="scroll-mt-32 bg-white rounded-md border border-stone-200 p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center gap-2.5 text-pine-800">
                <ClipboardCheck className="w-5 h-5" />
                <h2 className="text-2xl font-serif font-semibold text-stone-950">
                  Architectural Modification Requests (ARC)
                </h2>
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">
                Before starting exterior home projects—such as roof replacement, fencing, exterior
                painting, patio covers, swimming pools, or structural additions—homeowners must
                submit an Architectural Review Committee (ARC) application under Article VII of the
                TRACC Deed Restrictions.
              </p>
              <p className="text-sm text-stone-600">
                Completed applications and title-transfer inquiries may be directed to{" "}
                <span className="font-medium text-stone-900">{state.siteSettings.arcEmail}</span> or
                submitted via our Contact page.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-2.5">
              <Link
                href="/services/arc-modification"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-semibold transition-colors"
              >
                Submit ARC Application Online
              </Link>
              <a
                href="/documents/form-arc-review.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 text-xs font-medium transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                Download Blank ARC Form (PDF)
              </a>
            </div>
          </div>
        </section>

        {/* 6. Downloadable Public Forms */}
        <section id="forms" className="scroll-mt-32 space-y-4">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-serif font-semibold text-stone-950">
              Downloadable Resident Forms
            </h2>
            <Link
              href="/documents"
              className="text-sm font-medium text-pine-800 hover:underline"
            >
              Open full document library →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {publicForms.map((doc) => (
              <a
                key={doc.id}
                href={doc.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-md bg-white border border-stone-200 hover:border-pine-700/50 flex items-center justify-between gap-4 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-sand-700">{doc.category}</div>
                  <div className="text-sm font-semibold text-stone-950 truncate">{doc.title}</div>
                  <div className="text-xs text-stone-500 mt-0.5">
                    {doc.fileType} · {doc.fileSize} · Updated {doc.updatedAt}
                  </div>
                </div>
                <FileDown className="w-5 h-5 text-pine-800 shrink-0" />
              </a>
            ))}
          </div>
        </section>

        {/* 7. Frequently Asked Questions */}
        <section id="faq" className="scroll-mt-32 space-y-4">
          <div className="flex items-center gap-2.5 text-pine-800">
            <HelpCircle className="w-5 h-5" />
            <h2 className="text-2xl font-serif font-semibold text-stone-950">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="bg-white rounded-md border border-stone-200 divide-y divide-stone-200">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-stone-50 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-base font-medium text-stone-950">
                      {faq.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-stone-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-stone-500 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-stone-600 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. Local Cypress Resources */}
        <section id="local" className="scroll-mt-32 space-y-5">
          <h2 className="text-2xl font-serif font-semibold text-stone-950">
            Local Cypress &amp; Harris County Resources
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LOCAL_LINKS.map((group) => (
              <div
                key={group.group}
                className="p-5 rounded-md bg-white border border-stone-200 space-y-3"
              >
                <h3 className="text-sm font-sans font-semibold text-pine-900 border-b border-stone-200 pb-2">
                  {group.group}
                </h3>
                <ul className="space-y-2 text-xs">
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-stone-700 hover:text-pine-800 inline-flex items-center gap-1 hover:underline"
                      >
                        {item.label}
                        <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Map Lightbox Modal */}
      {zoomedMap && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedMap.title}
          onClick={() => setZoomedMap(null)}
        >
          <div
            className="bg-white rounded-lg max-w-3xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between">
              <h3 className="font-serif font-semibold text-stone-950">{zoomedMap.title}</h3>
              <button
                type="button"
                onClick={() => setZoomedMap(null)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
                aria-label="Close map preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative h-[60vh] bg-stone-100">
              <Image
                src={zoomedMap.image}
                alt={zoomedMap.title}
                fill
                sizes="90vw"
                className="object-contain p-2"
              />
            </div>
            <div className="px-5 py-3 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-xs text-stone-600">
              <span>{zoomedMap.description}</span>
              {zoomedMap.externalUrl && (
                <a
                  href={zoomedMap.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-pine-800 hover:underline inline-flex items-center gap-1 shrink-0 ml-4"
                >
                  {zoomedMap.externalLabel}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </PublicShell>
  );
}
