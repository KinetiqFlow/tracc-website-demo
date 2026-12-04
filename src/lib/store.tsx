"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type {
  DemoState,
  Announcement,
  CommunityEvent,
  CommunityDocument,
  PropertyRecord,
  ResidentContact,
  EmailCampaign,
  AdminPermissionMember,
  SiteSettings,
  ActivityLogEntry,
  ContactInquiry,
  RecipientGroupType,
  ResidentRequest,
  ResidentRequestStatus,
  EmailRoutingConfig,
} from "./types";
import { createInitialDemoState } from "./seed-data";

const STORAGE_KEY = "tracc_website_demo_state_v2";

interface DemoContextValue {
  state: DemoState;
  hydrated: boolean;
  resetDemoData: () => void;
  // Announcements
  upsertAnnouncement: (item: Announcement) => void;
  deleteAnnouncement: (id: string) => void;
  // Events
  upsertEvent: (item: CommunityEvent) => void;
  deleteEvent: (id: string) => void;
  // Documents
  upsertDocument: (item: CommunityDocument) => void;
  deleteDocument: (id: string) => void;
  // Properties & Contacts
  upsertPropertyContact: (propertyId: string, contact: ResidentContact) => void;
  deletePropertyContact: (propertyId: string, contactId: string) => void;
  updatePropertyNotes: (propertyId: string, notes: string) => void;
  importDemoContacts: (
    rows: { address: string; name: string; email: string; role: "Homeowner" | "Tenant" }[]
  ) => number;
  // Campaigns
  saveCampaign: (campaign: EmailCampaign, alsoPublishAnnouncement?: boolean) => void;
  deleteCampaign: (id: string) => void;
  // Site Settings
  updateSiteSettings: (settings: SiteSettings) => void;
  // Permissions
  upsertAdminMember: (member: AdminPermissionMember) => void;
  removeAdminMember: (id: string) => void;
  // Inquiries
  submitInquiry: (inquiry: Omit<ContactInquiry, "id" | "submittedAt">) => void;
  // Resident Requests & Email Routing
  addResidentRequest: (req: ResidentRequest) => void;
  updateResidentRequest: (
    id: string,
    updates: {
      status?: ResidentRequestStatus;
      assignedTo?: string;
      hoaOfficeFields?: Record<string, string>;
    },
    actor?: string
  ) => void;
  addRequestNote: (requestId: string, text: string, author?: string) => void;
  updateEmailRouting: (routing: EmailRoutingConfig) => void;
  // Helper: compute recipients for a group
  getRecipientsForGroup: (
    group: RecipientGroupType,
    selectedPropertyIds?: string[],
    customGroupName?: string
  ) => { email: string; name: string; property: string; status: string }[];
}

const DemoContext = createContext<DemoContextValue | null>(null);

function makeActivity(
  action: string,
  detail: string,
  category: ActivityLogEntry["category"],
  actor = "Board Admin (Demo)"
): ActivityLogEntry {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    detail,
    category,
  };
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(() => createInitialDemoState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as DemoState;
          if (parsed && Array.isArray(parsed.announcements) && Array.isArray(parsed.properties)) {
            setState(parsed);
          }
        }
      } catch {
        // ignore corrupted storage
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state, hydrated]);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDemoState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const upsertAnnouncement = useCallback((item: Announcement) => {
    setState((prev) => {
      const exists = prev.announcements.some((a) => a.id === item.id);
      const next = exists
        ? prev.announcements.map((a) => (a.id === item.id ? item : a))
        : [item, ...prev.announcements];
      const actionLabel = exists
        ? item.status === "published"
          ? "Updated published announcement"
          : `Saved announcement (${item.status})`
        : item.status === "published"
        ? "Published new announcement"
        : "Created announcement draft";
      return {
        ...prev,
        announcements: next,
        activityLog: [makeActivity(actionLabel, item.title, "content"), ...prev.activityLog].slice(0, 40),
      };
    });
  }, []);

  const deleteAnnouncement = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.announcements.find((a) => a.id === id);
      return {
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== id),
        activityLog: target
          ? [makeActivity("Removed announcement", target.title, "content"), ...prev.activityLog].slice(0, 40)
          : prev.activityLog,
      };
    });
  }, []);

  const upsertEvent = useCallback((item: CommunityEvent) => {
    setState((prev) => {
      const exists = prev.events.some((e) => e.id === item.id);
      const next = exists
        ? prev.events.map((e) => (e.id === item.id ? item : e))
        : [...prev.events, item];
      const actionLabel = exists
        ? item.status === "cancelled"
          ? "Cancelled community event"
          : "Updated community event"
        : "Added community event";
      return {
        ...prev,
        events: next,
        activityLog: [makeActivity(actionLabel, `${item.title} (${item.date})`, "calendar"), ...prev.activityLog].slice(0, 40),
      };
    });
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.events.find((e) => e.id === id);
      return {
        ...prev,
        events: prev.events.filter((e) => e.id !== id),
        activityLog: target
          ? [makeActivity("Deleted community event", target.title, "calendar"), ...prev.activityLog].slice(0, 40)
          : prev.activityLog,
      };
    });
  }, []);

  const upsertDocument = useCallback((item: CommunityDocument) => {
    setState((prev) => {
      const exists = prev.documents.some((d) => d.id === item.id);
      const next = exists
        ? prev.documents.map((d) => (d.id === item.id ? item : d))
        : [item, ...prev.documents];
      const actionLabel = exists ? "Updated document" : "Added sample document";
      return {
        ...prev,
        documents: next,
        activityLog: [
          makeActivity(actionLabel, `${item.title} (${item.visibility}, ${item.version})`, "documents"),
          ...prev.activityLog,
        ].slice(0, 40),
      };
    });
  }, []);

  const deleteDocument = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.documents.find((d) => d.id === id);
      return {
        ...prev,
        documents: prev.documents.filter((d) => d.id !== id),
        activityLog: target
          ? [makeActivity("Removed document", target.title, "documents"), ...prev.activityLog].slice(0, 40)
          : prev.activityLog,
      };
    });
  }, []);

  const upsertPropertyContact = useCallback((propertyId: string, contact: ResidentContact) => {
    setState((prev) => {
      let propertyAddress = propertyId;
      const nextProps = prev.properties.map((p) => {
        if (p.id !== propertyId) return p;
        propertyAddress = p.address;
        const exists = p.contacts.some((c) => c.id === contact.id);
        let updatedContacts = exists
          ? p.contacts.map((c) => (c.id === contact.id ? contact : c))
          : [...p.contacts, contact];
        if (contact.isPrimary) {
          updatedContacts = updatedContacts.map((c) =>
            c.id === contact.id ? c : { ...c, isPrimary: false }
          );
        }
        return { ...p, contacts: updatedContacts, notes: undefined };
      });
      return {
        ...prev,
        properties: nextProps,
        activityLog: [
          makeActivity("Updated resident contact", `${contact.name} — ${propertyAddress}`, "contacts"),
          ...prev.activityLog,
        ].slice(0, 40),
      };
    });
  }, []);

  const deletePropertyContact = useCallback((propertyId: string, contactId: string) => {
    setState((prev) => {
      let label = propertyId;
      const nextProps = prev.properties.map((p) => {
        if (p.id !== propertyId) return p;
        const removed = p.contacts.find((c) => c.id === contactId);
        if (removed) label = `${removed.name} (${p.address})`;
        return { ...p, contacts: p.contacts.filter((c) => c.id !== contactId) };
      });
      return {
        ...prev,
        properties: nextProps,
        activityLog: [makeActivity("Removed resident contact", label, "contacts"), ...prev.activityLog].slice(0, 40),
      };
    });
  }, []);

  const updatePropertyNotes = useCallback((propertyId: string, notes: string) => {
    setState((prev) => ({
      ...prev,
      properties: prev.properties.map((p) => (p.id === propertyId ? { ...p, notes } : p)),
    }));
  }, []);

  const importDemoContacts = useCallback(
    (rows: { address: string; name: string; email: string; role: "Homeowner" | "Tenant" }[]) => {
      let importedCount = 0;
      setState((prev) => {
        const nextProps: PropertyRecord[] = prev.properties.map((p) => ({
          ...p,
          contacts: [...p.contacts],
        }));
        for (const row of rows) {
          const match = nextProps.find(
            (p) => p.address.toLowerCase() === row.address.trim().toLowerCase()
          );
          if (match) {
            const already = match.contacts.some(
              (c) => c.email.toLowerCase() === row.email.trim().toLowerCase()
            );
            if (!already) {
              match.contacts.push({
                id: `cnt-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: row.name.trim(),
                email: row.email.trim().toLowerCase(),
                role: row.role,
                isPrimary: match.contacts.length === 0,
                status: "active",
                emailOptIn: true,
              });
              match.notes = undefined;
              importedCount++;
            }
          }
        }
        return {
          ...prev,
          properties: nextProps,
          activityLog: [
            makeActivity("Simulated CSV contact import", `Added ${importedCount} sample contact(s)`, "contacts"),
            ...prev.activityLog,
          ].slice(0, 40),
        };
      });
      return importedCount;
    },
    []
  );

  const saveCampaign = useCallback((campaign: EmailCampaign, alsoPublishAnnouncement = false) => {
    setState((prev) => {
      const exists = prev.campaigns.some((c) => c.id === campaign.id);
      let nextAnnouncements = prev.announcements;
      let finalCampaign = campaign;

      if (alsoPublishAnnouncement && campaign.status === "sent") {
        const annId = `ann-cmp-${Date.now()}`;
        const slug =
          campaign.subject
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") +
          "-" +
          Date.now().toString().slice(-4);
        const newAnn: Announcement = {
          id: annId,
          title: campaign.subject,
          slug,
          category: "Community Update",
          summary: campaign.body.replace(/\s+/g, " ").slice(0, 175) + (campaign.body.length > 175 ? "…" : ""),
          content: campaign.body,
          publishedAt: new Date().toISOString().slice(0, 10),
          author: "TRACC Board of Directors",
          status: "published",
          featured: false,
          important: campaign.noticeClassification === "formal_reminder",
          isDemoData: true,
        };
        nextAnnouncements = [newAnn, ...prev.announcements];
        finalCampaign = { ...campaign, publishedAsAnnouncementId: annId };
      }

      const nextCampaigns = exists
        ? prev.campaigns.map((c) => (c.id === finalCampaign.id ? finalCampaign : c))
        : [finalCampaign, ...prev.campaigns];

      const actionLabel =
        finalCampaign.status === "sent"
          ? "Sent simulated email campaign"
          : finalCampaign.status === "scheduled"
          ? "Scheduled simulated email"
          : "Saved email draft";

      return {
        ...prev,
        campaigns: nextCampaigns,
        announcements: nextAnnouncements,
        activityLog: [
          makeActivity(
            actionLabel,
            `${finalCampaign.subject} (${finalCampaign.recipientCount} recipients)`,
            "communication"
          ),
          ...prev.activityLog,
        ].slice(0, 40),
      };
    });
  }, []);

  const deleteCampaign = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.filter((c) => c.id !== id),
    }));
  }, []);

  const updateSiteSettings = useCallback((settings: SiteSettings) => {
    setState((prev) => ({
      ...prev,
      siteSettings: settings,
      activityLog: [
        makeActivity("Updated website homepage content", settings.heroTitle, "content"),
        ...prev.activityLog,
      ].slice(0, 40),
    }));
  }, []);

  const upsertAdminMember = useCallback((member: AdminPermissionMember) => {
    setState((prev) => {
      const exists = prev.adminMembers.some((m) => m.id === member.id);
      const next = exists
        ? prev.adminMembers.map((m) => (m.id === member.id ? member : m))
        : [...prev.adminMembers, member];
      return {
        ...prev,
        adminMembers: next,
        activityLog: [
          makeActivity(
            exists ? "Updated administrative role" : "Added administrative member",
            `${member.name} — ${member.role}`,
            "permissions"
          ),
          ...prev.activityLog,
        ].slice(0, 40),
      };
    });
  }, []);

  const removeAdminMember = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.adminMembers.find((m) => m.id === id);
      return {
        ...prev,
        adminMembers: prev.adminMembers.filter((m) => m.id !== id),
        activityLog: target
          ? [
              makeActivity("Removed administrative access", `${target.name} (${target.role})`, "permissions"),
              ...prev.activityLog,
            ].slice(0, 40)
          : prev.activityLog,
      };
    });
  }, []);

  const submitInquiry = useCallback((inquiry: Omit<ContactInquiry, "id" | "submittedAt">) => {
    setState((prev) => ({
      ...prev,
      inquiries: [
        {
          ...inquiry,
          id: `inq-${Date.now()}`,
          submittedAt: new Date().toISOString(),
        },
        ...prev.inquiries,
      ],
    }));
  }, []);

  const addResidentRequest = useCallback((req: ResidentRequest) => {
    setState((prev) => ({
      ...prev,
      residentRequests: [req, ...prev.residentRequests],
      activityLog: [
        makeActivity(
          `Received ${req.typeLabel}`,
          `${req.referenceNumber} — ${req.homeownerName} (${req.propertyAddress})`,
          "requests",
          req.homeownerName
        ),
        ...prev.activityLog,
      ].slice(0, 50),
    }));
  }, []);

  const updateResidentRequest = useCallback(
    (
      id: string,
      updates: {
        status?: ResidentRequestStatus;
        assignedTo?: string;
        hoaOfficeFields?: Record<string, string>;
      },
      actor = "Board Admin (Demo)"
    ) => {
      setState((prev) => {
        const target = prev.residentRequests.find((r) => r.id === id);
        if (!target) return prev;
        const changes: string[] = [];
        if (updates.status && updates.status !== target.status) {
          changes.push(`Status changed from ${target.status} to ${updates.status}`);
        }
        if (updates.assignedTo !== undefined && updates.assignedTo !== target.assignedTo) {
          changes.push(`Assigned to ${updates.assignedTo || "Unassigned"}`);
        }
        if (updates.hoaOfficeFields) {
          changes.push("Updated HOA-only administrative fields");
        }
        const summary = changes.join("; ") || "Updated request record";
        const now = new Date().toISOString();
        const nextRequests = prev.residentRequests.map((r) =>
          r.id === id
            ? {
                ...r,
                status: updates.status ?? r.status,
                assignedTo: updates.assignedTo ?? r.assignedTo,
                hoaOfficeFields: updates.hoaOfficeFields ?? r.hoaOfficeFields,
                activityHistory: [
                  {
                    id: `hist-${Date.now()}`,
                    timestamp: now,
                    actor,
                    summary,
                  },
                  ...r.activityHistory,
                ],
              }
            : r
        );
        return {
          ...prev,
          residentRequests: nextRequests,
          activityLog: [
            makeActivity("Updated resident request", `${target.referenceNumber}: ${summary}`, "requests", actor),
            ...prev.activityLog,
          ].slice(0, 50),
        };
      });
    },
    []
  );

  const addRequestNote = useCallback(
    (requestId: string, text: string, author = "Board Admin (Demo)") => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((prev) => {
        const now = new Date().toISOString();
        const target = prev.residentRequests.find((r) => r.id === requestId);
        return {
          ...prev,
          residentRequests: prev.residentRequests.map((r) =>
            r.id === requestId
              ? {
                  ...r,
                  internalNotes: [
                    {
                      id: `note-${Date.now()}`,
                      author,
                      timestamp: now,
                      text: trimmed,
                    },
                    ...r.internalNotes,
                  ],
                  activityHistory: [
                    {
                      id: `hist-${Date.now()}-n`,
                      timestamp: now,
                      actor: author,
                      summary: "Added internal administrative note",
                    },
                    ...r.activityHistory,
                  ],
                }
              : r
          ),
          activityLog: target
            ? [
                makeActivity("Added request note", `${target.referenceNumber}`, "requests", author),
                ...prev.activityLog,
              ].slice(0, 50)
            : prev.activityLog,
        };
      });
    },
    []
  );

  const updateEmailRouting = useCallback((routing: EmailRoutingConfig) => {
    setState((prev) => ({
      ...prev,
      emailRouting: routing,
      activityLog: [
        makeActivity(
          "Updated request email routing",
          `ARC → ${routing.arcDestination}; General → ${routing.generalDestination}`,
          "requests"
        ),
        ...prev.activityLog,
      ].slice(0, 50),
    }));
  }, []);

  const getRecipientsForGroup = useCallback(
    (
      group: RecipientGroupType,
      selectedPropertyIds?: string[],
      customGroupName?: string
    ) => {
      if (group === "board_members") {
        return state.adminMembers
          .filter((m) => m.active && m.role !== "Committee Member")
          .map((m) => ({
            email: m.email,
            name: m.name,
            property: `Board — ${m.title}`,
            status: "active",
          }));
      }

      const list: { email: string; name: string; property: string; status: string }[] = [];
      const seen = new Set<string>();

      for (const prop of state.properties) {
        if (group === "selected_properties") {
          if (!selectedPropertyIds?.includes(prop.id)) continue;
        }
        if (group === "custom_group") {
          if (customGroupName === "Lakefront & Egret Pond Ct" && prop.street !== "Egret Pond Ct") continue;
          if (customGroupName === "Cypress Reserve Dr Residents" && prop.street !== "Cypress Reserve Dr") continue;
          if (customGroupName === "Primary Contacts Only") {
            // handled below
          }
        }
        for (const c of prop.contacts) {
          if (!c.emailOptIn || c.status === "unsubscribed") continue;
          if (group === "homeowners" && c.role !== "Homeowner") continue;
          if (group === "tenants" && c.role !== "Tenant") continue;
          if (group === "custom_group" && customGroupName === "Primary Contacts Only" && !c.isPrimary) continue;
          const key = c.email.toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          list.push({ email: c.email, name: c.name, property: prop.address, status: c.status });
        }
      }
      return list;
    },
    [state.properties, state.adminMembers]
  );

  return (
    <DemoContext.Provider
      value={{
        state,
        hydrated,
        resetDemoData,
        upsertAnnouncement,
        deleteAnnouncement,
        upsertEvent,
        deleteEvent,
        upsertDocument,
        deleteDocument,
        upsertPropertyContact,
        deletePropertyContact,
        updatePropertyNotes,
        importDemoContacts,
        saveCampaign,
        deleteCampaign,
        updateSiteSettings,
        upsertAdminMember,
        removeAdminMember,
        submitInquiry,
        addResidentRequest,
        updateResidentRequest,
        addRequestNote,
        updateEmailRouting,
        getRecipientsForGroup,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used within DemoProvider");
  return ctx;
}
