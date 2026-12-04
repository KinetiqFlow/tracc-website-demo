import type {
  DemoState,
  PropertyRecord,
  ResidentContact,
  Announcement,
  CommunityEvent,
  CommunityDocument,
  EmailCampaign,
  AdminPermissionMember,
  SiteSettings,
  ActivityLogEntry,
} from "./types";

export const BOARD_MEMBERS = [
  { name: "Josh Riche", role: "President", focus: "Community Leadership & Gate Operations" },
  { name: "Don Emery", role: "Vice President", focus: "Board Coordination & Common Areas" },
  { name: "Rick Fisher", role: "Treasurer", focus: "Financial Stewardship & Irrigation" },
  { name: "Steven Schaefer", role: "Secretary", focus: "Governance Records, ARC & Pool" },
  { name: "Judy Fehnel", role: "Director", focus: "Community Engagement & Resident Support" },
] as const;

export const COMMITTEES = [
  {
    name: "Architectural Review Committee (ARC)",
    description:
      "Reviews exterior home modification requests under Article VII of the Deed Restrictions to preserve neighborhood harmony and property values.",
    scope: "Fences, roofing, exterior paint, patios, pools, landscaping structures, and additions.",
  },
  {
    name: "Landscape & Lake Committee",
    description:
      "Oversees common-area landscaping, entrance monument beds, lake health, fountain maintenance, and transition to surface-water irrigation.",
    scope: "Entrance beds, lake shoreline, bulkhead upkeep, tree care, and irrigation systems.",
  },
  {
    name: "Pool Committee",
    description:
      "Coordinates seasonal pool operations (May–October), facility maintenance, pool tag eligibility, and private resident reservations.",
    scope: "Pool house readiness, contractor coordination, safety signage, and reservation calendar.",
  },
  {
    name: "Gate & Security Committee",
    description:
      "Maintains the four 1,800-lb hydraulic entrance/exit gates, call box directory updates, clicker distribution, and school bus schedules.",
    scope: "Gate mechanics, call box programming, vendor coordination, and Constable Pct. 4 liaison.",
  },
  {
    name: "Social & Welcome Committee",
    description:
      "Plans neighborhood traditions such as the Spring Egg Hunt, seasonal garage sales, holiday decorating contest, and welcoming new neighbors.",
    scope: "Community gatherings, welcome packets, and neighborhood recognition events.",
  },
  {
    name: "Communications & Website Committee",
    description:
      "Manages resident announcements, neighborhood email updates, the digital document library, and community calendar accuracy.",
    scope: "Website publishing, resident email communications, and community notices.",
  },
  {
    name: "Budget & Audit Committee",
    description:
      "Assists the Treasurer in reviewing annual budgets, reserve planning, vendor contracts, and assessment stewardship.",
    scope: "Annual financial review, capital reserve planning, and vendor cost analysis.",
  },
];

// Deterministic generator for 132 fictional TRACC properties (example.com emails only)
function generateDemoProperties(): PropertyRecord[] {
  const streets = [
    { name: "Cypress Reserve Dr", startNum: 14202, count: 30 },
    { name: "Timber Creek Ln", startNum: 14302, count: 26 },
    { name: "Egret Pond Ct", startNum: 14402, count: 22 },
    { name: "Willow Bend Way", startNum: 14502, count: 28 },
    { name: "Preserve Oak Dr", startNum: 14602, count: 26 },
  ];

  const firstNames = [
    "Michael", "Sarah", "David", "Jennifer", "Robert", "Emily", "James", "Ashley",
    "Christopher", "Amanda", "Daniel", "Melissa", "Matthew", "Stephanie", "Andrew", "Rebecca",
    "Thomas", "Laura", "William", "Rachel", "Jonathan", "Megan", "Kevin", "Hannah",
    "Brian", "Nicole", "Mark", "Katherine", "Paul", "Lauren", "Eric", "Angela",
    "Gregory", "Christine", "Jeffrey", "Heather", "Scott", "Michelle", "Kenneth", "Kimberly",
    "Patrick", "Natalie", "Stephen", "Victoria", "Timothy", "Elizabeth", "Raymond", "Cynthia",
  ];

  const spouseNames = [
    "Claire", "Aaron", "Lisa", "Nathan", "Karen", "Ryan", "Susan", "Brandon",
    "Patricia", "Justin", "Linda", "Benjamin", "Barbara", "Samuel", "Diane", "Tyler",
    "Carol", "Zachary", "Sharon", "Ethan", "Nancy", "Caleb", "Sandra", "Noah",
    "Donna", "Lucas", "Brenda", "Owen", "Pamela", "Isaac", "Cheryl", "Henry",
  ];

  const lastNames = [
    "Anderson", "Bennett", "Caldwell", "Dalton", "Ellison", "Fletcher", "Garrett", "henderson",
    "Ingram", "Jensen", "Keller", "Lawson", "Mitchell", "Nolan", "Olsen", "Patterson",
    "Quinn", "Reynolds", "Simmons", "Thornton", "Underwood", "Vance", "Whitaker", "Young",
    "Alvarez", "Brooks", "castillo", "Davenport", "Evans", "Foster", "Graham", "Holloway",
    "Irwin", "Jackson", "Kennedy", "Lambert", "Morales", "Newman", "Ortiz", "Parker",
    "Ramirez", "Sanders", "Taylor", "Vargas", "Wallace", "Zimmerman", "Barton", "Chambers",
    "Delgado", "Franklin", "Gibson", "Hawkins", "Kerr", "Logan", "Manning", "Norris",
  ].map((n) => n.charAt(0).toUpperCase() + n.slice(1));

  // Indices (0-based) with intentional demo conditions
  const missingContactIndices = new Set([5, 14, 27, 39, 51, 64, 78, 91, 103, 112, 121, 129]);
  const bouncedIndices = new Set([8, 44, 87]);
  const unsubscribedIndices = new Set([19, 73]);
  const tenantIndices = new Set([3, 12, 24, 33, 47, 58, 69, 82, 95, 108, 117, 125]);
  // Intentional duplicate email pair: indices 11 and 62 share a demo email
  const duplicateIndexA = 11;
  const duplicateIndexB = 62;

  const properties: PropertyRecord[] = [];
  let idx = 0;

  for (const street of streets) {
    for (let i = 0; i < street.count; i++) {
      const lotNumber = `Lot ${String(idx + 1).padStart(3, "0")}`;
      const houseNum = street.startNum + i * 4;
      const address = `${houseNum} ${street.name}`;
      const id = `prop-${String(idx + 1).padStart(3, "0")}`;

      const contacts: ResidentContact[] = [];

      if (!missingContactIndices.has(idx)) {
        const last = lastNames[idx % lastNames.length];
        const first = firstNames[(idx * 3 + 1) % firstNames.length];
        const role = tenantIndices.has(idx) ? "Tenant" : "Homeowner";
        const emailSlug =
          idx === duplicateIndexA || idx === duplicateIndexB
            ? "shared.household.demo@example.com"
            : `${first.toLowerCase()}.${last.toLowerCase()}${idx + 1}@example.com`;

        const isBounced = bouncedIndices.has(idx);
        const isUnsub = unsubscribedIndices.has(idx);

        contacts.push({
          id: `cnt-${idx + 1}-a`,
          name: `${first} ${last}`,
          email: emailSlug,
          phone: `(281) 555-${String(1000 + ((idx * 37) % 8999)).padStart(4, "0")}`,
          role,
          isPrimary: true,
          status: isBounced ? "bounced" : isUnsub ? "unsubscribed" : "active",
          emailOptIn: !isUnsub,
          deliveryIssueNote: isBounced
            ? "550 Mailbox unavailable — verify updated resident email"
            : undefined,
        });

        // Add secondary contact for ~55% of properties with contacts
        if (idx % 2 === 0 || idx % 5 === 0) {
          const secondFirst = spouseNames[(idx * 5 + 2) % spouseNames.length];
          contacts.push({
            id: `cnt-${idx + 1}-b`,
            name: `${secondFirst} ${last}`,
            email: `${secondFirst.toLowerCase()}.${last.toLowerCase()}${idx + 1}@example.com`,
            role,
            isPrimary: false,
            status: "active",
            emailOptIn: true,
          });
        }

        // If tenant-occupied, also list off-site homeowner contact on half of them
        if (role === "Tenant" && idx % 3 === 0) {
          const ownerLast = lastNames[(idx + 17) % lastNames.length];
          const ownerFirst = firstNames[(idx + 9) % firstNames.length];
          contacts.push({
            id: `cnt-${idx + 1}-owner`,
            name: `${ownerFirst} ${ownerLast}`,
            email: `${ownerFirst.toLowerCase()}.${ownerLast.toLowerCase()}.owner@example.com`,
            role: "Homeowner",
            isPrimary: false,
            status: "active",
            emailOptIn: true,
          });
        }
      }

      properties.push({
        id,
        lotNumber,
        address,
        street: street.name,
        contacts,
        notes: missingContactIndices.has(idx)
          ? "No email on file — follow up with welcome postcard"
          : undefined,
      });

      idx++;
    }
  }

  return properties;
}

const initialAnnouncements: Announcement[] = [
  {
    id: "ann-demo-1",
    title: "Q1 2027 HOA Board Meeting & Community Open Forum",
    slug: "q1-2027-hoa-board-meeting",
    category: "HOA Governance",
    summary:
      "Join the Board of Directors at the TRACC Pool House for our quarterly community meeting covering 2027 budget priorities, lake health, and gate maintenance.",
    content:
      "Neighbors,\n\nPlease mark your calendars for our upcoming Q1 2027 HOA Board Meeting on Tuesday, January 19, 2027 at 7:00 PM at the TRACC Pool House. As always, please bring a folding chair.\n\nAgenda highlights include:\n• 2027 operating budget & reserve review\n• Common-area surface-water irrigation performance update\n• Spring pool preparation schedule\n• Open homeowner comment period\n\nThis is a demonstration announcement showing how board members can publish clear, dated notices to the homepage and announcements hub in seconds.",
    publishedAt: "2026-12-03",
    author: "TRACC Board of Directors",
    status: "published",
    featured: true,
    important: true,
    isDemoData: true,
  },
  {
    id: "ann-demo-2",
    title: "Annual Winter Gate Servicing & Call Box Check",
    slug: "winter-gate-servicing-call-box-check",
    category: "Gate & Security",
    summary:
      "Preventative maintenance on the four hydraulic entrance and exit gates is scheduled for Wednesday morning. Brief intermittent delays may occur.",
    content:
      "Our gate service technician will perform scheduled winter preventative maintenance on all four hydraulic gate operators and the visitor call box on Wednesday, December 16, 2026 between 9:00 AM and 11:30 AM.\n\nDuring testing, the gates may remain open briefly while technicians inspect hinges, safety loops, and battery backups. Please use caution when entering or exiting.\n\nIf your household remote clicker needs a fresh battery or you need to update your call box phone number, please submit a Gate Access Form via the Documents library.\n\n(Demonstration announcement — fictional schedule for prototype review.)",
    publishedAt: "2026-12-01",
    author: "Gate & Security Committee",
    status: "published",
    featured: false,
    important: true,
    isDemoData: true,
  },
  {
    id: "ann-demo-3",
    title: "Holiday Decorating & Neighborhood Appreciation Reminder",
    slug: "holiday-decorating-reminder-2026",
    category: "Social & Events",
    summary:
      "Thank you to everyone brightening our wooded streets this December! Friendly reminder regarding holiday lighting schedules and January takedown.",
    content:
      "The Reserve at Cypress Creek looks wonderful this holiday season! Thank you to all residents who decorated their homes and helped keep our entrance monument festive.\n\nAs a friendly reminder from the Social Committee:\n• Please keep decorative cords clear of sidewalks and drainage areas.\n• Holiday decorations should be taken down in early January once the season concludes.\n\n(Demonstration announcement — sample seasonal update.)",
    publishedAt: "2026-11-28",
    author: "Social & Welcome Committee",
    status: "published",
    featured: false,
    important: false,
    isDemoData: true,
  },
  {
    id: "ann-demo-4",
    title: "2027 Pool Season Planning & Committee Volunteers Needed",
    slug: "2027-pool-season-volunteers",
    category: "Pool & Amenities",
    summary:
      "While the pool is closed for the winter season, we are organizing our volunteer Pool Committee for spring opening in May.",
    content:
      "Our neighborhood pool operates May through October each year thanks to the dedication of homeowner volunteers.\n\nWe are looking for 2–3 additional neighbors to join the Pool Committee for the 2027 season to assist with opening readiness, signage checks, and coordinating private resident reservations.\n\nInterested in helping? Use the Contact page and select 'Pool and Amenities' to reach out.\n\n(Demonstration announcement.)",
    publishedAt: "2026-11-20",
    author: "Pool Committee",
    status: "published",
    featured: false,
    important: false,
    isDemoData: true,
  },
  {
    id: "ann-hist-1",
    title: "August 2026 Community Update: Irrigation Transition & Lake Bulkhead Cleanup",
    slug: "august-2026-irrigation-lake-update",
    category: "Maintenance",
    summary:
      "Historical summary: Transition from groundwater well to surface water for common-area irrigation, Saturday lake bulkhead cleanup, and Cy-Fair ISD back-to-school bus safety reminder.",
    content:
      "Historical Public Notice (August 2026):\n\n• Common-Area Irrigation: Completed transition from groundwater well to surface water, including flushing sand from irrigation zones.\n• Volunteer Lake Bulkhead Cleanup: Neighbors gathered Saturday morning (7:30–9:00 AM) to tidy the lake shoreline and bulkhead.\n• Tree Care: Scheduled removal of a dead water oak between the pool fence and lake.\n• Back-to-School Safety: Reminder to avoid street parking during school bus hours so Cy-Fair ISD buses can navigate safely through the neighborhood.",
    publishedAt: "2026-08-18",
    author: "TRACC Historical Archive",
    status: "archived",
    featured: false,
    important: false,
    isDemoData: false,
    isHistorical: true,
  },
  {
    id: "ann-hist-2",
    title: "2026 Pool Season Opening & Updated Reservation Policy",
    slug: "2026-pool-season-opening",
    category: "Pool & Amenities",
    summary:
      "Historical summary: Pool opened Saturday, May 2, 2026 for the May–October season with updated reservation guidelines ($100 for 2 hours, $150 for 3 hours).",
    content:
      "Historical Public Notice (May 2026):\n\nThe TRACC neighborhood pool opened for the 2026 season on Saturday, May 2, 2026. Residents in good standing accessed the pool 7 days a week using their electronic magnetic pool tag (up to 4 guests per household).\n\nPool contractor vacuuming occurred Monday, Wednesday, and Friday between approximately 12:00 PM and 2:00 PM. Private resident reservations were available for 2-hour ($100) or 3-hour ($150) blocks, limited to one per weekend and two non-consecutive rentals per week.",
    publishedAt: "2026-05-01",
    author: "TRACC Historical Archive",
    status: "archived",
    featured: false,
    important: false,
    isDemoData: false,
    isHistorical: true,
  },
  {
    id: "ann-hist-3",
    title: "Lake Remediation & Shoreline Shrub Planting Complete",
    slug: "lake-remediation-april-2025",
    category: "Maintenance",
    summary:
      "Historical summary: Bentonite and EES-13 lake water quality treatment completed alongside volunteer shrub planting along the pool fence.",
    content:
      "Historical Public Notice (May 2025):\n\nOn April 26, 2025, lake remediation work including Bentonite and EES-13 application was completed to improve water clarity and shoreline stability, paired with new shrub plantings along the pool perimeter fence.",
    publishedAt: "2025-05-02",
    author: "TRACC Historical Archive",
    status: "archived",
    featured: false,
    important: false,
    isDemoData: false,
    isHistorical: true,
  },
  {
    id: "ann-draft-1",
    title: "Draft: Spring 2027 Neighborhood Garage Sale Dates",
    slug: "spring-2027-garage-sale-draft",
    category: "Social & Events",
    summary:
      "Draft notice for the annual Spring Garage Sale (gates open at 7:00 AM, sale 8:00 AM – 12:00 PM). Pending final date confirmation by Social Committee.",
    content:
      "Neighbors,\n\nWe are finalizing the date for our annual Spring Neighborhood Garage Sale in April 2027. Traditionally, entrance gates open at 7:00 AM for setup and the sale runs from 8:00 AM to Noon.\n\n(Draft — review and publish when ready in Website Content Management.)",
    publishedAt: "2026-12-04",
    author: "Social & Welcome Committee",
    status: "draft",
    featured: false,
    important: false,
    isDemoData: true,
  },
];

const initialEvents: CommunityEvent[] = [
  {
    id: "evt-1",
    title: "Holiday Lights Stroll & Hot Cocoa Meet-Up",
    category: "Social Events",
    date: "2026-12-12",
    startTime: "6:30 PM",
    endTime: "8:00 PM",
    location: "TRACC Pool House Courtyard",
    description:
      "Casual neighborhood evening stroll to admire holiday decorations followed by warm cider and cocoa at the pool house. (Demonstration event.)",
    status: "scheduled",
    published: true,
    isDemoData: true,
  },
  {
    id: "evt-2",
    title: "Preventative Hydraulic Gate & Call Box Servicing",
    category: "Community Maintenance",
    date: "2026-12-16",
    startTime: "9:00 AM",
    endTime: "11:30 AM",
    location: "Main Entrance Gate",
    description:
      "Scheduled technician inspection of all four hydraulic gates, safety loops, and call box directory. Brief intermittent delays possible. (Demonstration event.)",
    status: "scheduled",
    published: true,
    isDemoData: true,
  },
  {
    id: "evt-3",
    title: "Annual Winter Lake Shoreline Volunteer Clean-Up",
    category: "Volunteer Activities",
    date: "2027-01-16",
    startTime: "8:00 AM",
    endTime: "10:00 AM",
    location: "Community Lake & Bulkhead",
    description:
      "Join neighbors for our annual winter shoreline and common-area tidy-up. Gloves, trash bags, and coffee provided. (Demonstration event.)",
    status: "scheduled",
    published: true,
    isDemoData: true,
  },
  {
    id: "evt-4",
    title: "Q1 2027 HOA Board & Community Meeting",
    category: "HOA Meetings",
    date: "2027-01-19",
    startTime: "7:00 PM",
    endTime: "8:30 PM",
    location: "TRACC Pool House (Bring a Chair)",
    description:
      "Quarterly open HOA Board meeting covering 2027 budget priorities, committee reports, and resident open forum. (Demonstration event.)",
    status: "scheduled",
    published: true,
    isDemoData: true,
  },
  {
    id: "evt-5",
    title: "Common-Area Irrigation & Entrance Bed Mulching",
    category: "Community Maintenance",
    date: "2027-02-06",
    startTime: "8:30 AM",
    endTime: "1:00 PM",
    location: "Front Entrance Monument & Lake Perimeter",
    description:
      "Spring landscaping refresh and seasonal irrigation zone inspection. Please watch for landscaping crews near the entrance. (Demonstration event.)",
    status: "scheduled",
    published: true,
    isDemoData: true,
  },
  {
    id: "evt-6",
    title: "Sample Pool Reservation Hold — Private Resident Event",
    category: "Pool Reservations",
    date: "2027-05-15",
    startTime: "11:00 AM",
    endTime: "2:00 PM",
    location: "TRACC Community Pool",
    description:
      "Example of how approved 3-hour private pool reservations appear on the community calendar during the May–October pool season. (Demonstration event.)",
    status: "scheduled",
    published: true,
    isDemoData: true,
  },
];

const initialDocuments: CommunityDocument[] = [
  {
    id: "doc-pub-1",
    title: "Homeowner Gate Access & Directory Form",
    category: "Gate Access Forms",
    description:
      "Official TRACC form to request gate remote clickers, private household entry codes, or call box directory updates.",
    visibility: "public",
    version: "v2022.02",
    updatedAt: "2022-02-15",
    fileSize: "59 KB",
    fileType: "PDF",
    fileUrl: "/documents/form-homeowner-gate.pdf",
    isSample: false,
    archived: false,
  },
  {
    id: "doc-pub-2",
    title: "Pool Access & Liability Waiver Form",
    category: "Pool Forms",
    description:
      "Required resident waiver for activating electronic magnetic pool tags for the May–October swim season.",
    visibility: "public",
    version: "v2022.02",
    updatedAt: "2022-02-15",
    fileSize: "135 KB",
    fileType: "PDF",
    fileUrl: "/documents/form-pool-waiver.pdf",
    isSample: false,
    archived: false,
  },
  {
    id: "doc-pub-3",
    title: "Pool Reservation Request Form (2026)",
    category: "Pool Forms",
    description:
      "Application form and rules for private resident pool reservations (2-hour $100 or 3-hour $150 blocks, non-holiday dates).",
    visibility: "public",
    version: "v2026.02",
    updatedAt: "2026-02-10",
    fileSize: "95 KB",
    fileType: "PDF",
    fileUrl: "/documents/form-pool-reservation-2026.pdf",
    isSample: false,
    archived: false,
  },
  {
    id: "doc-pub-4",
    title: "Architectural Review Committee (ARC) Application Form",
    category: "Architectural Forms",
    description:
      "Submit this form prior to exterior modifications including roofing, fencing, exterior paint, patios, pools, or structural changes.",
    visibility: "public",
    version: "Rev 1 (2022)",
    updatedAt: "2022-06-08",
    fileSize: "76 KB",
    fileType: "PDF",
    fileUrl: "/documents/form-arc-review.pdf",
    isSample: false,
    archived: false,
  },
  {
    id: "doc-res-1",
    title: "Deed Restrictions & Covenants (CC&Rs) — Sample Restricted Document",
    category: "Governing Documents",
    description:
      "Fictional demonstration placeholder illustrating how official Deed Restrictions would be hosted in the resident-restricted document area.",
    visibility: "resident",
    version: "Sample v1.0",
    updatedAt: "2026-10-01",
    fileSize: "Sample Preview",
    fileType: "PDF (Demo)",
    isSample: true,
    archived: false,
    samplePreviewContent:
      "DEMONSTRATION PLACEHOLDER — DEED RESTRICTIONS & COVENANTS\n\nIn a production deployment, the official recorded TRACC Deed Restrictions & Covenants would be stored securely here behind individual resident authentication (replacing the legacy shared universal password).\n\nNo private or password-protected HOA documents from the existing website have been copied into this prototype.",
  },
  {
    id: "doc-res-2",
    title: "TRACC Policies & Architectural Guidelines — Sample Restricted Document",
    category: "Policies & Guidelines",
    description:
      "Fictional demonstration placeholder representing neighborhood architectural standards, fencing guidelines, and common-area policies.",
    visibility: "resident",
    version: "Sample v2.1",
    updatedAt: "2026-09-15",
    fileSize: "Sample Preview",
    fileType: "PDF (Demo)",
    isSample: true,
    archived: false,
    samplePreviewContent:
      "DEMONSTRATION PLACEHOLDER — POLICIES & GUIDELINES\n\nThis sample entry demonstrates how board members can organize, version, and control visibility for HOA policies and ARC guidelines without editing WordPress pages manually.",
  },
  {
    id: "doc-res-3",
    title: "Q3 2026 HOA Board Meeting Minutes — Sample Restricted Document",
    category: "Meeting Minutes",
    description:
      "Fictional sample minutes demonstrating structured meeting record archiving for resident review.",
    visibility: "resident",
    version: "Approved Draft (Sample)",
    updatedAt: "2026-10-14",
    fileSize: "Sample Preview",
    fileType: "PDF (Demo)",
    isSample: true,
    archived: false,
    samplePreviewContent:
      "DEMONSTRATION PLACEHOLDER — BOARD MEETING MINUTES\n\nMeeting Date: October 6, 2026 (Sample Record)\nLocation: TRACC Pool House\n\n1. Call to Order & Quorum Confirmation\n2. Approval of Prior Meeting Minutes\n3. Treasurer Financial Summary\n4. Committee Updates (Gate, Pool, Lake & Landscape, ARC, Social)\n5. Homeowner Open Forum & Adjournment\n\nNote: This is fictional demonstration text, not actual TRACC minutes.",
  },
  {
    id: "doc-pub-5",
    title: "New Resident Welcome Guide — Sample Resource",
    category: "Other Resident Resources",
    description:
      "Sample one-page overview of trash days (Best Trash Tue/Fri), MUD #5 water, Constable Pct. 4, gate clickers, and pool season.",
    visibility: "public",
    version: "Sample v1.0",
    updatedAt: "2026-11-12",
    fileSize: "Sample Preview",
    fileType: "Guide (Demo)",
    isSample: true,
    archived: false,
    samplePreviewContent:
      "WELCOME TO THE RESERVE AT CYPRESS CREEK (SAMPLE GUIDE)\n\n• Trash Pickup: Best Trash — Tuesday & Friday (via NW Harris Co MUD #5)\n• Water & Sewer: NW Harris County MUD #5 (281-290-6500)\n• Security Patrol: Harris County Constable Pct. 4 (281-376-3472)\n• Pool Season: May – October (Electronic magnetic tag required)\n• Gate Access: Submit the Gate Access Form to register clickers & call box directory\n• Little Free Library: Charter #129906 at the Pool House front gate",
  },
];

const initialCampaigns: EmailCampaign[] = [
  {
    id: "cmp-1",
    subject: "Reminder: Winter Hydraulic Gate Maintenance — Dec 16",
    body: "Hello Reserve at Cypress Creek neighbors,\n\nOur gate service technician will perform scheduled winter preventative maintenance on all four hydraulic gates and the call box on Wednesday, December 16 from 9:00 AM to 11:30 AM.\n\nPlease use caution when entering or exiting during this window. Thank you for your patience!\n\n— TRACC Board of Directors",
    recipientGroup: "all_subscribed",
    recipientGroupLabel: "All Subscribed Residents",
    recipientCount: 192,
    attachments: ["Winter-Gate-Schedule-Note.pdf"],
    status: "sent",
    noticeClassification: "routine",
    createdAt: "2026-12-01T14:15:00Z",
    sentAt: "2026-12-01T14:30:00Z",
    publishedAsAnnouncementId: "ann-demo-2",
    stats: {
      delivered: 189,
      opened: 151,
      bounced: 3,
      failedEmails: [
        {
          email: "robert.ingram9@example.com",
          property: "14234 Cypress Reserve Dr",
          reason: "550 Mailbox unavailable",
        },
        {
          email: "ashley.morales45@example.com",
          property: "14358 Timber Creek Ln",
          reason: "550 Mailbox unavailable",
        },
        {
          email: "daniel.simmons88@example.com",
          property: "14538 Willow Bend Way",
          reason: "550 Mailbox unavailable",
        },
      ],
    },
  },
  {
    id: "cmp-2",
    subject: "Save the Date: Q1 2027 HOA Board Meeting (Jan 19)",
    body: "Neighbors,\n\nPlease join us for the Q1 2027 HOA Board Meeting on Tuesday, January 19, 2027 at 7:00 PM at the TRACC Pool House. Please bring a chair.\n\nNote: This email is a routine community courtesy reminder and does not replace formal statutory notice where required by Texas law or governing documents.\n\n— TRACC Board of Directors",
    recipientGroup: "homeowners",
    recipientGroupLabel: "Homeowners Only",
    recipientCount: 174,
    attachments: [],
    status: "sent",
    noticeClassification: "formal_reminder",
    createdAt: "2026-12-03T16:00:00Z",
    sentAt: "2026-12-03T16:12:00Z",
    publishedAsAnnouncementId: "ann-demo-1",
    stats: {
      delivered: 171,
      opened: 138,
      bounced: 3,
      failedEmails: [
        {
          email: "robert.ingram9@example.com",
          property: "14234 Cypress Reserve Dr",
          reason: "550 Mailbox unavailable",
        },
        {
          email: "ashley.morales45@example.com",
          property: "14358 Timber Creek Ln",
          reason: "550 Mailbox unavailable",
        },
        {
          email: "daniel.simmons88@example.com",
          property: "14538 Willow Bend Way",
          reason: "550 Mailbox unavailable",
        },
      ],
    },
  },
  {
    id: "cmp-3",
    subject: "Draft: Annual Winter Lake Clean-Up Volunteers",
    body: "Hi everyone,\n\nWe are organizing our annual winter lake shoreline clean-up for Saturday, January 16 from 8:00 AM to 10:00 AM. Coffee and donuts will be waiting at the pool house!\n\nReply or sign up via the Contact page if you can lend a hand.",
    recipientGroup: "all_subscribed",
    recipientGroupLabel: "All Subscribed Residents",
    recipientCount: 192,
    attachments: [],
    status: "draft",
    noticeClassification: "routine",
    createdAt: "2026-12-04T09:40:00Z",
  },
];

const initialAdminMembers: AdminPermissionMember[] = [
  {
    id: "adm-1",
    name: "Josh Riche",
    title: "President",
    email: "president.demo@example.com",
    role: "Full Administrator",
    active: true,
    assignedAt: "2026-11-18",
  },
  {
    id: "adm-2",
    name: "Don Emery",
    title: "Vice President",
    email: "vp.demo@example.com",
    role: "Board Member",
    active: true,
    assignedAt: "2026-11-18",
  },
  {
    id: "adm-3",
    name: "Rick Fisher",
    title: "Treasurer",
    email: "treasurer.demo@example.com",
    role: "Board Member",
    active: true,
    assignedAt: "2026-11-18",
  },
  {
    id: "adm-4",
    name: "Steven Schaefer",
    title: "Secretary",
    email: "secretary.demo@example.com",
    role: "Full Administrator",
    active: true,
    assignedAt: "2026-11-18",
  },
  {
    id: "adm-5",
    name: "Judy Fehnel",
    title: "Director",
    email: "director.demo@example.com",
    role: "Communications Manager",
    active: true,
    assignedAt: "2026-11-18",
  },
  {
    id: "adm-6",
    name: "Alex Morgan (Sample Volunteer)",
    title: "Social Committee Chair",
    email: "social.chair.demo@example.com",
    role: "Committee Member",
    active: true,
    assignedAt: "2026-11-22",
  },
];

const initialSiteSettings: SiteSettings = {
  heroTitle: "The Reserve at Cypress Creek",
  heroSubtitle:
    "A wooded, gated community of 132 single-family homes nestled along the Little Cypress Creek Nature Preserve in Cypress, Texas.",
  welcomeHeading: "An Established, Neighbor-Led Community",
  welcomeText:
    "Located 25 miles northwest of downtown Houston, The Reserve at Cypress Creek features brick homes averaging 2,800 square feet on generous 60'–70' wooded lots. Our community is proudly self-managed by a five-member volunteer homeowner Board of Directors dedicated to preserving our tranquil lake, pool, gated entrance, and neighborhood character.",
  statusBannerEnabled: true,
  statusBannerText:
    "Next Quarterly HOA Board Meeting: Tuesday, January 19, 2027 at 7:00 PM at the TRACC Pool House (Demo Schedule).",
  nextMeetingHighlight: "Tuesday, January 19, 2027 · 7:00 PM · TRACC Pool House",
  hoaEmail: "reserveatcypresscreek@yahoo.com",
  arcEmail: "rccacctg@gmail.com",
};

const initialActivityLog: ActivityLogEntry[] = [
  {
    id: "act-1",
    timestamp: "2026-12-03T16:12:00Z",
    actor: "Board Admin (Demo)",
    action: "Sent simulated email campaign",
    detail: "Save the Date: Q1 2027 HOA Board Meeting (174 recipients)",
    category: "communication",
  },
  {
    id: "act-2",
    timestamp: "2026-12-03T16:10:00Z",
    actor: "Board Admin (Demo)",
    action: "Published announcement",
    detail: "Q1 2027 HOA Board Meeting & Community Open Forum",
    category: "content",
  },
  {
    id: "act-3",
    timestamp: "2026-12-01T14:30:00Z",
    actor: "Board Admin (Demo)",
    action: "Sent simulated email campaign",
    detail: "Reminder: Winter Hydraulic Gate Maintenance (192 recipients)",
    category: "communication",
  },
  {
    id: "act-4",
    timestamp: "2026-11-22T10:15:00Z",
    actor: "Board Admin (Demo)",
    action: "Updated administrative role",
    detail: "Assigned Committee Member access to Social Committee Chair",
    category: "permissions",
  },
  {
    id: "act-5",
    timestamp: "2026-11-12T11:05:00Z",
    actor: "Board Admin (Demo)",
    action: "Uploaded sample resource",
    detail: "New Resident Welcome Guide (Public)",
    category: "documents",
  },
];

export function createInitialDemoState(): DemoState {
  return {
    announcements: initialAnnouncements,
    events: initialEvents,
    documents: initialDocuments,
    properties: generateDemoProperties(),
    campaigns: initialCampaigns,
    adminMembers: initialAdminMembers,
    siteSettings: initialSiteSettings,
    activityLog: initialActivityLog,
    inquiries: [],
  };
}
