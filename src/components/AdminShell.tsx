"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  FileEdit,
  Mail,
  Users,
  FolderOpen,
  Calendar,
  Shield,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { useDemo } from "@/lib/store";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/requests", label: "Resident Requests", icon: Inbox },
  { href: "/admin/content", label: "Website Content", icon: FileEdit },
  { href: "/admin/communications", label: "Neighborhood Email", icon: Mail },
  { href: "/admin/contacts", label: "Resident Contacts", icon: Users },
  { href: "/admin/documents", label: "Documents & Forms", icon: FolderOpen },
  { href: "/admin/calendar", label: "Community Calendar", icon: Calendar },
  { href: "/admin/permissions", label: "Access & Roles", icon: Shield },
];

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { state } = useDemo();
  const newRequestsCount = state.residentRequests.filter((r) => r.status === "New").length;

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <div className="flex-1 flex flex-col lg:flex-row bg-stone-100/70">
      {/* Mobile Admin Subheader */}
      <div className="lg:hidden bg-white border-b border-stone-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-stone-200">
            <Image src="/images/logo.webp" alt="TRACC seal" fill sizes="32px" className="object-contain" />
          </div>
          <span className="font-serif font-semibold text-sm text-stone-950">
            Board Admin Portal
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen((p) => !p)}
          className="p-1.5 rounded border border-stone-200 text-stone-700 cursor-pointer"
          aria-label="Toggle admin menu"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "block" : "hidden"
        } lg:block w-full lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-stone-200 flex flex-col`}
      >
        <div className="p-5 border-b border-stone-200 hidden lg:flex items-center gap-3">
          <div className="relative w-10 h-10 shrink-0 rounded-full overflow-hidden border border-stone-200 bg-white">
            <Image src="/images/logo.webp" alt="TRACC seal" fill sizes="40px" className="object-contain p-0.5" />
          </div>
          <div className="min-w-0">
            <div className="font-serif font-semibold text-sm text-stone-950 leading-tight truncate">
              TRACC Board Portal
            </div>
            <div className="text-[11px] text-stone-500">Volunteer Admin Demo</div>
          </div>
        </div>

        <nav aria-label="Board administration navigation" className="p-3 space-y-1 flex-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? "bg-pine-800 text-white"
                    : "text-stone-700 hover:bg-stone-100 hover:text-stone-950"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{item.label}</span>
                {item.href === "/admin/requests" && newRequestsCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      active ? "bg-sand-500 text-pine-950" : "bg-pine-100 text-pine-900"
                    }`}
                  >
                    {newRequestsCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-stone-200 space-y-2.5">
          <Link
            href="/"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Public Website
          </Link>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            Simulated board workspace. Changes persist locally in your browser and immediately
            update the public prototype.
          </p>
        </div>
      </aside>

      {/* Main Admin Content Area */}
      <main className="flex-1 min-w-0">
        <div className="bg-white border-b border-stone-200 px-4 sm:px-8 py-5">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-serif font-semibold text-stone-950">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-stone-600">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8">{children}</div>
      </main>
    </div>
  );
}
