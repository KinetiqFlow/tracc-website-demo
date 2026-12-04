"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, CheckCircle2, Circle, ArrowRight, Compass, ShieldAlert } from "lucide-react";

interface WalkthroughModalProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    number: 1,
    title: "Modernized neighborhood website",
    description:
      "Explore the homepage, authentic TRACC photography, mobile-friendly navigation, resident guide, and current five-member HOA Board overview.",
    href: "/",
    cta: "Open Homepage",
  },
  {
    number: 2,
    title: "Easy access to community documents",
    description:
      "Review how recorded governing documents (CC&Rs, deed restrictions, bylaws, policies, and blank forms) are accessible without a shared password, while sensitive records stay restricted.",
    href: "/documents",
    cta: "Open Documents",
  },
  {
    number: 3,
    title: "Digital homeowner request submission",
    description:
      "Try any of the six online Resident Services forms (Gate Remote, Gate Access, Pool Access Card, Reserve the Pool, ARC Modification, or Homeowner Info) using the built-in Fill Sample Demo Data button.",
    href: "/services",
    cta: "Open Resident Services",
  },
  {
    number: 4,
    title: "Administrative review of the submitted request",
    description:
      "Switch to the Board Admin Portal's Resident Requests queue to review submitted details, preview board & homeowner emails, assign a committee, add internal notes, and update status.",
    href: "/admin/requests",
    cta: "Open Request Queue",
  },
  {
    number: 5,
    title: "Website announcement creation and publication",
    description:
      "Create and publish a sample community announcement in Website Content, then return to the public website to see it appear immediately.",
    href: "/admin/content",
    cta: "Open Website Content",
  },
  {
    number: 6,
    title: "Neighborhood-wide email composition and simulated delivery",
    description:
      "Choose a template and resident audience, preview the email, and confirm a simulated send—then inspect Communication History (no real emails are ever sent).",
    href: "/admin/communications",
    cta: "Open Neighborhood Email",
  },
  {
    number: 7,
    title: "Resident contact management",
    description:
      "Browse the 132 fictional TRACC properties, filter by missing contact info or duplicate emails, edit a sample record, or test the CSV import validator.",
    href: "/admin/contacts",
    cta: "Open Resident Contacts",
  },
  {
    number: 8,
    title: "Community calendar and document management",
    description:
      "Add or cancel a sample calendar event or adjust a document's Public vs. Resident-Restricted visibility, and verify the update on the public website.",
    href: "/admin/calendar",
    cta: "Open Calendar Manager",
  },
];

export function WalkthroughModal({ open, onClose }: WalkthroughModalProps) {
  const [completed, setCompleted] = useState<number[]>([]);

  if (!open) return null;

  const toggleStep = (num: number) => {
    setCompleted((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkthrough-title"
    >
      <div className="bg-white rounded-lg border border-stone-200 shadow-2xl max-w-2xl w-full max-h-[88vh] flex flex-col">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4 bg-stone-50 rounded-t-lg">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-pine-800" />
            <div>
              <h2 id="walkthrough-title" className="text-lg font-semibold text-stone-950">
                Board Reviewer Guided Walkthrough
              </h2>
              <p className="text-xs text-stone-600">
                8 quick steps to evaluate the modernized website and board portal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-500 hover:text-stone-900 p-1.5 rounded hover:bg-stone-200/70 cursor-pointer"
            aria-label="Close guided walkthrough"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-3">
          <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-950 leading-relaxed flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>Use Fictional Sample Data Only:</strong> Please use the built-in sample data
              buttons rather than entering real personal information, real signatures, actual gate
              access codes, or confidential documents. All changes stay privately on your device, no
              real emails are sent, and you can click <strong>Reset Demo</strong> anytime.
            </div>
          </div>

          <ol className="space-y-2.5">
            {STEPS.map((step) => {
              const isDone = completed.includes(step.number);
              return (
                <li
                  key={step.number}
                  className={`p-3.5 rounded-md border transition-colors ${
                    isDone
                      ? "bg-stone-50 border-stone-200"
                      : "bg-white border-stone-200 hover:border-pine-700/40"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleStep(step.number)}
                      className="mt-0.5 text-pine-800 hover:text-pine-950 cursor-pointer shrink-0"
                      aria-label={`Mark step ${step.number} as ${isDone ? "incomplete" : "complete"}`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                      ) : (
                        <Circle className="w-5 h-5 text-stone-400" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3
                          className={`text-sm font-semibold font-sans ${
                            isDone ? "line-through text-stone-500" : "text-stone-950"
                          }`}
                        >
                          {step.number}. {step.title}
                        </h3>
                        <Link
                          href={step.href}
                          onClick={onClose}
                          className="inline-flex items-center gap-1 text-xs font-medium text-pine-800 hover:text-pine-950 underline underline-offset-2 shrink-0"
                        >
                          {step.cta}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                      <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="px-6 py-3.5 border-t border-stone-200 bg-stone-50 rounded-b-lg flex items-center justify-between">
          <span className="text-xs text-stone-600">
            Progress: {completed.length} of {STEPS.length} reviewed
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-medium cursor-pointer"
          >
            Start Exploring
          </button>
        </div>
      </div>
    </div>
  );
}
