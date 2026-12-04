"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  FileDown,
  Mail,
  ShieldAlert,
  Sparkles,
  ExternalLink,
  Eye,
  Edit3,
  AlertCircle,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import type { ResidentRequest } from "@/lib/types";
import { downloadRequestSummaryPdf } from "@/lib/pdf-generator";

interface RequestShellProps {
  title: string;
  subtitle: string;
  sourcePdfPath: string;
  sourcePdfLabel: string;
  destinationEmail: string;
  onFillSample: () => void;
  step: "edit" | "review" | "submitted";
  onBackToEdit: () => void;
  onConfirmSubmit: () => void;
  isSubmitting: boolean;
  reviewItems: { label: string; value: string }[];
  reviewAttachments?: string[];
  reviewNotice?: string;
  submittedRequest: ResidentRequest | null;
  errors?: string[];
  children: React.ReactNode;
}

export function RequestShell({
  title,
  subtitle,
  sourcePdfPath,
  sourcePdfLabel,
  destinationEmail,
  onFillSample,
  step,
  onBackToEdit,
  onConfirmSubmit,
  isSubmitting,
  reviewItems,
  reviewAttachments = [],
  reviewNotice,
  submittedRequest,
  errors = [],
  children,
}: RequestShellProps) {
  const [emailTab, setEmailTab] = useState<"board" | "homeowner">("board");

  return (
    <PublicShell>
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-pine-800 hover:text-pine-950 mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Resident Services
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                Digital Resident Service
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-serif font-semibold text-stone-950">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-stone-600 max-w-2xl">{subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {step === "edit" && (
                <button
                  type="button"
                  onClick={onFillSample}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-sand-100 hover:bg-sand-200 text-stone-900 border border-sand-200 text-xs font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sand-700" />
                  Fill Sample Demo Data
                </button>
              )}
              <a
                href={sourcePdfPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-white hover:bg-stone-50 text-stone-700 border border-stone-300 text-xs font-medium"
              >
                <FileDown className="w-3.5 h-3.5" />
                {sourcePdfLabel}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Privacy & Demo Disclaimer */}
        <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong>Interactive Prototype — Use Fictional Data Only:</strong> Do not enter real
            personal information, actual gate codes, or private documents. Submissions stay in your
            browser&apos;s demo state and are <strong>not</strong> emailed to{" "}
            <span className="font-mono">{destinationEmail}</span> or delivered to the HOA.
          </div>
        </div>

        {/* Validation Errors */}
        {errors.length > 0 && step === "edit" && (
          <div
            role="alert"
            className="p-4 rounded-md bg-red-50 border border-red-200 text-red-900 text-xs space-y-1"
          >
            <div className="font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-red-700" />
              Please review the following before continuing:
            </div>
            <ul className="list-disc pl-5 space-y-0.5">
              {errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* STEP 1: FORM */}
        {step === "edit" && children}

        {/* STEP 2: REVIEW BEFORE SUBMIT */}
        {step === "review" && (
          <div className="bg-white rounded-md border border-stone-200 p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div>
                <h2 className="text-xl font-serif font-semibold text-stone-950">
                  Review Your Request Before Submitting
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Intended production routing: <span className="font-mono">{destinationEmail}</span>{" "}
                  (simulated in demo)
                </p>
              </div>
              <button
                type="button"
                onClick={onBackToEdit}
                className="inline-flex items-center gap-1 text-xs font-semibold text-pine-800 hover:underline cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Details
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {reviewItems
                .filter((i) => i.value && i.value.trim().length > 0)
                .map((item) => (
                  <div key={item.label} className="p-3 rounded bg-stone-50 border border-stone-200/80">
                    <dt className="text-xs font-semibold text-stone-500">{item.label}</dt>
                    <dd className="mt-1 text-stone-950 whitespace-pre-line break-words">
                      {item.value}
                    </dd>
                  </div>
                ))}
            </dl>

            {reviewAttachments.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-stone-700">
                  Simulated Attachments ({reviewAttachments.length})
                </div>
                <ul className="text-xs text-stone-600 list-disc pl-5 space-y-0.5">
                  {reviewAttachments.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            )}

            {reviewNotice && (
              <div className="p-3.5 rounded bg-pine-50 border border-pine-100 text-xs text-pine-950">
                {reviewNotice}
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200">
              <button
                type="button"
                onClick={onBackToEdit}
                className="px-4 py-2.5 rounded-md border border-stone-300 bg-white hover:bg-stone-50 text-sm font-medium text-stone-800 cursor-pointer"
              >
                Back to Edit
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onConfirmSubmit}
                className="px-6 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? "Submitting..." : "Confirm & Submit Demo Request"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CONFIRMATION & SIMULATED EMAIL + PDF */}
        {step === "submitted" && submittedRequest && (
          <div className="space-y-6">
            <div className="bg-white rounded-md border border-emerald-200 p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-serif font-semibold text-stone-950">
                      Demo Request Submitted
                    </h2>
                    <span className="px-2.5 py-0.5 rounded bg-pine-100 text-pine-900 text-xs font-mono font-bold">
                      {submittedRequest.referenceNumber}
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 text-xs font-semibold">
                      Status: Pending HOA Review
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                    Your simulated request has been logged in the Board Administration Portal&apos;s{" "}
                    <strong>Resident Requests</strong> queue. Submitting a request does not
                    automatically activate access credentials, confirm pool reservations, or approve
                    modifications.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    downloadRequestSummaryPdf({
                      referenceNumber: submittedRequest.referenceNumber,
                      title: submittedRequest.typeLabel,
                      submittedAt: submittedRequest.submittedAt,
                      homeownerName: submittedRequest.homeownerName,
                      propertyAddress: submittedRequest.propertyAddress,
                      email: submittedRequest.email,
                      phone: submittedRequest.phone,
                      routedTo: submittedRequest.boardEmailPreview.to,
                      details: submittedRequest.details,
                      attachments: submittedRequest.attachments.map(
                        (a) => `${a.category}: ${a.fileName} (${a.fileSize})`
                      ),
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  Download Completed PDF Summary
                </button>
                <Link
                  href="/admin/requests"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-sand-100 hover:bg-sand-200 text-stone-950 border border-sand-200 text-xs font-semibold"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open in Board Admin Queue
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-white hover:bg-stone-50 text-stone-700 border border-stone-300 text-xs font-medium"
                >
                  Return to Resident Services
                </Link>
              </div>
            </div>

            {/* Simulated Email Notification Previews */}
            <div className="bg-white rounded-md border border-stone-200 overflow-hidden">
              <div className="px-5 py-4 bg-stone-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-pine-800" />
                  <h3 className="text-sm font-serif font-semibold text-stone-950">
                    Simulated Email Notification Previews
                  </h3>
                </div>
                <div className="inline-flex rounded bg-stone-200/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => setEmailTab("board")}
                    className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                      emailTab === "board"
                        ? "bg-white text-pine-900 shadow-xs"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    <Eye className="w-3 h-3 inline mr-1" />
                    HOA Board Notification
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailTab("homeowner")}
                    className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                      emailTab === "homeowner"
                        ? "bg-white text-pine-900 shadow-xs"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    Homeowner Confirmation
                  </button>
                </div>
              </div>

              {(() => {
                const activeEmail =
                  emailTab === "board"
                    ? submittedRequest.boardEmailPreview
                    : submittedRequest.homeownerEmailPreview;
                return (
                  <div className="p-5 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded bg-stone-50 border border-stone-200 text-stone-700">
                      <div>
                        <strong>To:</strong> {activeEmail.to}
                      </div>
                      <div>
                        <strong>From:</strong> {activeEmail.from}
                      </div>
                      {activeEmail.replyTo && (
                        <div>
                          <strong>Reply-To:</strong> {activeEmail.replyTo}
                        </div>
                      )}
                      <div>
                        <strong>Subject:</strong> {activeEmail.subject}
                      </div>
                    </div>
                    <pre className="p-4 rounded bg-stone-50 border border-stone-200 whitespace-pre-wrap font-sans text-xs text-stone-800 leading-relaxed max-h-80 overflow-y-auto">
                      {activeEmail.body}
                    </pre>
                    <p className="text-[11px] text-stone-500">{activeEmail.providerNote}</p>
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </PublicShell>
  );
}

export function generateReferenceNumber(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TRACC-2026-${num}`;
}

export function makeDemoId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}
