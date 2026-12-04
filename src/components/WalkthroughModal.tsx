"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, CheckCircle2, Circle, ArrowRight, Compass } from "lucide-react";

interface WalkthroughModalProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    number: 1,
    title: "Explore the redesigned neighborhood website",
    description:
      "Browse the homepage, authentic TRACC photography, resident resources (gate, pool, utilities, maps), HOA board overview, and searchable documents.",
    href: "/",
    cta: "Open Homepage",
  },
  {
    number: 2,
    title: "Switch to the Board Administration Portal",
    description:
      "Use the top banner toggle to enter the board dashboard—no login required in this interactive prototype.",
    href: "/admin",
    cta: "Open Admin Dashboard",
  },
  {
    number: 3,
    title: "Create and publish a community announcement",
    description:
      "Draft a new neighborhood update, mark it as Important or Featured, preview it, and click Publish.",
    href: "/admin/content",
    cta: "Go to Website Content",
  },
  {
    number: 4,
    title: "Return to the public website and see the update live",
    description:
      "Switch back to the public website to confirm your published announcement immediately appears on the homepage and announcements feed.",
    href: "/announcements",
    cta: "View Announcements",
  },
  {
    number: 5,
    title: "Compose a neighborhood-wide email",
    description:
      "Replace manual spreadsheets and Yahoo Mail BCC lists: pick a template, select a recipient group, see the live recipient count, and optionally cross-post to the website.",
    href: "/admin/communications",
    cta: "Open Communications",
  },
  {
    number: 6,
    title: "Simulate sending the email",
    description:
      "Preview the branded email, review recipient counts and formal-notice disclaimers, and confirm simulated delivery (no real emails are ever sent).",
    href: "/admin/communications",
    cta: "Try Send Workflow",
  },
  {
    number: 7,
    title: "Review communication history & delivery tracking",
    description:
      "Inspect simulated open/delivery statistics and flagged bounced email addresses in the Communication History tab.",
    href: "/admin/communications?tab=history",
    cta: "View History",
  },
  {
    number: 8,
    title: "Explore resident contact management",
    description:
      "Filter the 132 fictional TRACC properties by missing contacts, duplicates, or bounced emails, edit a household record, or test the CSV import validator.",
    href: "/admin/contacts",
    cta: "Open Resident Contacts",
  },
  {
    number: 9,
    title: "Update a community event or document",
    description:
      "Add or cancel a calendar event, or toggle a document between Public and Resident-Restricted visibility, then verify the change on the public site.",
    href: "/admin/documents",
    cta: "Manage Documents",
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
                9 quick steps to evaluate the modernized website and board portal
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
          <div className="p-3.5 rounded-md bg-pine-50 border border-pine-100 text-xs text-pine-900 leading-relaxed">
            <strong>Safe Sandbox:</strong> All changes stay inside your browser&apos;s local storage.
            No real emails are sent, no existing TRACC systems are connected, and you can click{" "}
            <strong>Reset Demo</strong> in the top bar at any time.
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
