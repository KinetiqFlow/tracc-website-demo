export type AnnouncementCategory =
  | "Community Update"
  | "HOA Governance"
  | "Pool & Amenities"
  | "Gate & Security"
  | "Maintenance"
  | "Social & Events";

export type AnnouncementStatus = "published" | "draft" | "archived";

export interface Announcement {
  id: string;
  title: string;
  slug: string;
  category: AnnouncementCategory;
  summary: string;
  content: string;
  publishedAt: string; // ISO date string YYYY-MM-DD
  author: string;
  status: AnnouncementStatus;
  featured: boolean;
  important: boolean;
  isDemoData: boolean;
  isHistorical?: boolean;
}

export type EventCategory =
  | "HOA Meetings"
  | "Social Events"
  | "Community Maintenance"
  | "Pool Reservations"
  | "Volunteer Activities";

export interface CommunityEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  location: string;
  description: string;
  status: "scheduled" | "cancelled";
  published: boolean;
  isDemoData: boolean;
}

export type DocumentCategory =
  | "Governing Documents"
  | "Policies & Guidelines"
  | "Meeting Minutes"
  | "Architectural Forms"
  | "Gate Access Forms"
  | "Pool Forms"
  | "Other Resident Resources";

export interface CommunityDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  description: string;
  visibility: "public" | "resident";
  version: string;
  updatedAt: string; // YYYY-MM-DD
  fileSize: string;
  fileType: string;
  fileUrl?: string; // local public PDF if real public form
  isSample: boolean;
  archived: boolean;
  samplePreviewContent?: string;
}

export type ResidentRole = "Homeowner" | "Tenant";
export type ContactDeliveryStatus = "active" | "bounced" | "unsubscribed";

export interface ResidentContact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: ResidentRole;
  isPrimary: boolean;
  status: ContactDeliveryStatus;
  emailOptIn: boolean;
  deliveryIssueNote?: string;
}

export interface PropertyRecord {
  id: string;
  lotNumber: string;
  address: string;
  street: string;
  contacts: ResidentContact[];
  notes?: string;
}

export type RecipientGroupType =
  | "all_subscribed"
  | "homeowners"
  | "tenants"
  | "board_members"
  | "selected_properties"
  | "custom_group";

export interface EmailCampaign {
  id: string;
  subject: string;
  body: string;
  recipientGroup: RecipientGroupType;
  recipientGroupLabel: string;
  selectedPropertyIds?: string[];
  customGroupName?: string;
  recipientCount: number;
  attachments: string[];
  status: "draft" | "scheduled" | "sent";
  noticeClassification: "routine" | "formal_reminder";
  createdAt: string;
  sentAt?: string;
  scheduledFor?: string;
  publishedAsAnnouncementId?: string;
  stats?: {
    delivered: number;
    opened: number;
    bounced: number;
    failedEmails: { email: string; property: string; reason: string }[];
  };
}

export type AdminRole =
  | "Full Administrator"
  | "Board Member"
  | "Communications Manager"
  | "Committee Member";

export interface AdminPermissionMember {
  id: string;
  name: string;
  title: string;
  email: string;
  role: AdminRole;
  active: boolean;
  assignedAt: string;
}

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  welcomeHeading: string;
  welcomeText: string;
  statusBannerEnabled: boolean;
  statusBannerText: string;
  nextMeetingHighlight: string;
  hoaEmail: string;
  arcEmail: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
  category:
    | "content"
    | "communication"
    | "contacts"
    | "documents"
    | "calendar"
    | "permissions"
    | "requests";
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  propertyAddress: string;
  category: string;
  subject: string;
  message: string;
  submittedAt: string;
}

// --- Resident Services & Digital Forms ---

export type ResidentRequestType =
  | "gate_remote"
  | "gate_access"
  | "homeowner_info"
  | "pool_card"
  | "pool_reservation"
  | "arc_modification";

export type ResidentRequestStatus =
  | "New"
  | "Under Review"
  | "Additional Information Required"
  | "Approved"
  | "Declined"
  | "Completed";

export interface RequestAttachmentMeta {
  id: string;
  category: string;
  fileName: string;
  fileSize: string;
}

export interface RequestInternalNote {
  id: string;
  author: string;
  timestamp: string;
  text: string;
}

export interface RequestActivityItem {
  id: string;
  timestamp: string;
  actor: string;
  summary: string;
}

export interface SimulatedEmailPreview {
  to: string;
  from: string;
  replyTo?: string;
  subject: string;
  body: string;
  attachments: string[];
  generatedAt: string;
  providerNote: string;
}

export interface EmailRoutingConfig {
  generalDestination: string; // reserveatcypresscreek@yahoo.com
  arcDestination: "TRACC_ARC@yahoo.com" | "reserveatcypresscreek@yahoo.com";
}

export interface ResidentRequest {
  id: string;
  referenceNumber: string; // e.g. TRACC-2026-4102
  type: ResidentRequestType;
  typeLabel: string;
  homeownerName: string;
  propertyAddress: string;
  email: string;
  phone: string;
  submittedAt: string; // ISO timestamp
  status: ResidentRequestStatus;
  assignedTo: string;
  summary: string;
  details: Record<string, string>;
  hoaOfficeFields?: Record<string, string>;
  attachments: RequestAttachmentMeta[];
  boardEmailPreview: SimulatedEmailPreview;
  homeownerEmailPreview: SimulatedEmailPreview;
  internalNotes: RequestInternalNote[];
  activityHistory: RequestActivityItem[];
  sourceFormPdf: string;
  isDemoData: boolean;
}

export interface DemoState {
  announcements: Announcement[];
  events: CommunityEvent[];
  documents: CommunityDocument[];
  properties: PropertyRecord[];
  campaigns: EmailCampaign[];
  adminMembers: AdminPermissionMember[];
  siteSettings: SiteSettings;
  activityLog: ActivityLogEntry[];
  inquiries: ContactInquiry[];
  residentRequests: ResidentRequest[];
  emailRouting: EmailRoutingConfig;
}
