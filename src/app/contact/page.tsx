"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Send, CheckCircle2, Info, ShieldAlert, ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { useDemo } from "@/lib/store";

const INQUIRY_CATEGORIES = [
  "General HOA inquiry",
  "Architectural request",
  "Gate access",
  "Pool and amenities",
  "Community maintenance",
  "Social committee",
];

export default function ContactPage() {
  const { state, submitInquiry } = useDemo();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [category, setCategory] = useState(INQUIRY_CATEGORIES[0]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    submitInquiry({
      name: name.trim(),
      email: email.trim(),
      propertyAddress: propertyAddress.trim(),
      category,
      subject: subject.trim() || category,
      message: message.trim(),
    });
    setSubmitted(true);
    setName("");
    setEmail("");
    setPropertyAddress("");
    setSubject("");
    setMessage("");
  };

  return (
    <PublicShell>
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-sand-700">
            Reach the Association
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-serif font-semibold text-stone-950">
            Contact the HOA
          </h1>
          <p className="mt-2 text-sm sm:text-base text-stone-600 max-w-2xl">
            Route questions directly to the appropriate volunteer board or committee lead. Select an
            inquiry category below to send a message.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-md border border-stone-200 p-6 sm:p-8">
            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
                <h2 className="text-xl font-serif font-semibold text-stone-950">
                  Simulated Inquiry Received
                </h2>
                <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                  Thank you! Your inquiry was logged in this browser&apos;s demonstration state. In
                  a production deployment, it would be routed to the corresponding HOA committee
                  inbox with an automatic confirmation receipt.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-medium cursor-pointer"
                >
                  Submit Another Demo Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-3 rounded-md bg-sand-50 border border-sand-200 flex items-start gap-2 text-xs text-stone-700">
                  <Info className="w-4 h-4 text-sand-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Prototype Simulation:</strong> Submitting this form simulates an HOA
                    inquiry locally in your browser. No real email is sent.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Jordan Taylor"
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:border-pine-700"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="resident@example.com"
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:border-pine-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-address"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Property Street Address (Optional)
                    </label>
                    <input
                      id="contact-address"
                      type="text"
                      value={propertyAddress}
                      onChange={(e) => setPropertyAddress(e.target.value)}
                      placeholder="e.g., 14210 Cypress Reserve Dr"
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:border-pine-700"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-category"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Inquiry Category *
                    </label>
                    <select
                      id="contact-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white focus:outline-none focus:border-pine-700"
                    >
                      {INQUIRY_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief summary of your question"
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:border-pine-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can the HOA Board or committee help?"
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md focus:outline-none focus:border-pine-700"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Submit Simulated Inquiry
                </button>
              </form>
            )}
          </div>

          {/* Direct Association Contacts */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-pine-50 rounded-md border border-pine-200 p-5 space-y-2.5">
              <h2 className="text-base font-serif font-semibold text-pine-950">
                Submitting a Gate, Pool, ARC, or Contact Request?
              </h2>
              <p className="text-xs text-pine-900 leading-relaxed">
                Use our guided online Resident Services forms to submit structured requests with
                automatic reference numbers and PDF receipts.
              </p>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-pine-800 hover:bg-pine-900 text-white text-xs font-semibold transition-colors"
              >
                Open Resident Services
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white rounded-md border border-stone-200 p-6 space-y-4">
              <h2 className="text-lg font-serif font-semibold text-stone-950">
                Association Email Contacts
              </h2>
              <div className="space-y-3 text-sm">
                <div className="p-3.5 rounded bg-stone-50 border border-stone-200">
                  <div className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                    HOA Board of Directors
                  </div>
                  <div className="mt-1 flex items-center gap-2 font-medium text-stone-900">
                    <Mail className="w-4 h-4 text-pine-800" />
                    {state.siteSettings.hoaEmail}
                  </div>
                  <p className="mt-1 text-xs text-stone-600">
                    General neighborhood inquiries, gate &amp; pool questions, maintenance notices,
                    and committee volunteering.
                  </p>
                </div>

                <div className="p-3.5 rounded bg-stone-50 border border-stone-200">
                  <div className="text-xs font-semibold uppercase tracking-wider text-sand-700">
                    Architectural Committee (ARC) &amp; Title Transfers
                  </div>
                  <div className="mt-1 flex items-center gap-2 font-medium text-stone-900">
                    <Mail className="w-4 h-4 text-pine-800" />
                    ARC Applications: {state.emailRouting.arcDestination}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-stone-700">
                    <Mail className="w-3.5 h-3.5 text-stone-500" />
                    Title / Accounting: {state.siteSettings.arcEmail}
                  </div>
                  <p className="mt-1.5 text-xs text-stone-600">
                    Exterior modification (ARC) applications and closing/title transfer paperwork.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-md bg-amber-50 border border-amber-200 space-y-2 text-xs text-amber-950">
              <div className="flex items-center gap-2 font-semibold text-amber-900">
                <ShieldAlert className="w-4 h-4" />
                Emergencies &amp; Security Patrol
              </div>
              <p className="leading-relaxed">
                For life-safety emergencies, always dial <strong>911</strong>. For non-emergency
                neighborhood security or Vacation Watch requests, contact{" "}
                <strong>Harris County Constable Precinct 4</strong> at{" "}
                <strong>281-376-3472</strong>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
