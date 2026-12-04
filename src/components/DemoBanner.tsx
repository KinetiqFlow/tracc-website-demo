"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  RotateCcw,
  ShieldCheck,
  Globe,
  AlertTriangle,
  X,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import { WalkthroughModal } from "./WalkthroughModal";

export function DemoBanner() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const { resetDemoData } = useDemo();
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  const handleConfirmReset = () => {
    resetDemoData();
    setResetConfirmOpen(false);
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 3500);
  };

  return (
    <>
      <div
        role="region"
        aria-label="Interactive demonstration controls"
        className="bg-pine-950 text-stone-100 border-b border-pine-800 text-xs sm:text-sm sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-sand-500/20 text-sand-200 border border-sand-500/40 font-semibold text-[11px] uppercase tracking-wider shrink-0">
              Prototype
            </span>
            <span className="font-medium text-stone-100 truncate">
              TRACC Digital Modernization — Interactive Demo
            </span>
            {resetNotice && (
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded bg-emerald-900/70 text-emerald-200 text-xs">
                Demo data reset
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Switcher between Public Site and Board Admin Portal */}
            <div
              className="inline-flex rounded-md bg-pine-900 p-0.5 border border-pine-700"
              role="group"
              aria-label="Switch demo view"
            >
              <Link
                href="/"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  !isAdmin
                    ? "bg-sand-500 text-pine-950 font-semibold"
                    : "text-stone-200 hover:text-white"
                }`}
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Public Website</span>
              </Link>
              <Link
                href="/admin"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  isAdmin
                    ? "bg-sand-500 text-pine-950 font-semibold"
                    : "text-stone-200 hover:text-white"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Board Admin Portal</span>
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setWalkthroughOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-pine-700 bg-pine-900 hover:bg-pine-800 text-stone-100 text-xs font-medium transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-sand-500" aria-hidden="true" />
              <span className="hidden sm:inline">Guided Walkthrough</span>
              <span className="sm:hidden">Tour</span>
            </button>

            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-pine-700 hover:bg-pine-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
              title="Reset demonstration data"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Reset Demo</span>
            </button>
          </div>
        </div>
      </div>

      <WalkthroughModal
        open={walkthroughOpen}
        onClose={() => setWalkthroughOpen(false)}
      />

      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="bg-white rounded-lg border border-stone-200 shadow-xl max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-amber-700">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h2 id="reset-dialog-title" className="text-lg font-semibold text-stone-950">
                  Reset Demonstration Data?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="text-stone-500 hover:text-stone-800 p-1 cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-3 text-sm text-stone-600 leading-relaxed">
              This will restore all sample announcements, events, resident contacts, documents,
              simulated email campaigns, and homepage settings to their initial demonstration state
              in this browser.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 text-sm font-medium text-white bg-pine-800 hover:bg-pine-900 rounded-md cursor-pointer"
              >
                Reset All Demo Data
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
