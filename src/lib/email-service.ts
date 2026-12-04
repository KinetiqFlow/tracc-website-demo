import type {
  EmailRoutingConfig,
  RequestAttachmentMeta,
  ResidentRequestType,
  SimulatedEmailPreview,
} from "./types";

/**
 * Interchangeable Email Provider Interface
 *
 * In this interactive prototype, SimulatedEmailProvider generates realistic
 * previews without connecting to Yahoo Mail or sending any real messages.
 *
 * In a future production deployment, a server-side YahooSmtpEmailProvider
 * (using Nodemailer + Yahoo app password over TLS 465/587) or an API provider
 * can implement this exact interface behind Next.js API routes.
 */
export interface EmailProvider {
  readonly providerName: string;
  readonly isSimulated: boolean;
  buildRequestEmails(input: BuildRequestEmailInput): {
    boardEmail: SimulatedEmailPreview;
    homeownerEmail: SimulatedEmailPreview;
  };
}

export interface BuildRequestEmailInput {
  referenceNumber: string;
  type: ResidentRequestType;
  typeLabel: string;
  homeownerName: string;
  propertyAddress: string;
  email: string;
  phone: string;
  submittedAt: string;
  details: Record<string, string>;
  attachments: RequestAttachmentMeta[];
  routing: EmailRoutingConfig;
}

const RESTRICTED_KEYS = new Set(["personalGateCode", "gateCode", "accessCode"]);

export function getDestinationEmail(
  type: ResidentRequestType,
  routing: EmailRoutingConfig
): string {
  if (type === "arc_modification") {
    return routing.arcDestination;
  }
  return routing.generalDestination;
}

export function sanitizeDetailsForEmail(details: Record<string, string>): Record<string, string> {
  const safe: Record<string, string> = {};
  for (const [k, v] of Object.entries(details)) {
    if (RESTRICTED_KEYS.has(k)) {
      safe[k] = "[RESTRICTED CREDENTIAL OMITTED FROM EMAIL — VIEW IN SECURE ADMIN QUEUE]";
    } else {
      safe[k] = v;
    }
  }
  return safe;
}

export class SimulatedEmailProvider implements EmailProvider {
  readonly providerName = "Simulated Email Provider (Production Target: Configurable Server-Side Yahoo SMTP)";
  readonly isSimulated = true;

  buildRequestEmails(input: BuildRequestEmailInput): {
    boardEmail: SimulatedEmailPreview;
    homeownerEmail: SimulatedEmailPreview;
  } {
    const destination = getDestinationEmail(input.type, input.routing);
    const safeDetails = sanitizeDetailsForEmail(input.details);
    const formattedDate = new Date(input.submittedAt).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    const detailLines = Object.entries(safeDetails)
      .filter(([, val]) => val && val.trim().length > 0)
      .map(([key, val]) => `• ${key}: ${val}`)
      .join("\n");

    const attachmentNames = [
      `${input.referenceNumber}-Request-Summary.pdf`,
      ...input.attachments.map((a) => `${a.category}: ${a.fileName} (${a.fileSize})`),
    ];

    const boardBody = [
      `NEW RESIDENT REQUEST — ${input.typeLabel.toUpperCase()}`,
      `Reference Number: ${input.referenceNumber}`,
      `Submitted: ${formattedDate}`,
      ``,
      `HOMEOWNER INFORMATION`,
      `• Name: ${input.homeownerName}`,
      `• Property Address: ${input.propertyAddress}`,
      `• Email (Reply-To): ${input.email}`,
      `• Phone: ${input.phone || "Not provided"}`,
      ``,
      `REQUEST DETAILS`,
      detailLines || "• (See attached summary)",
      ``,
      `ATTACHMENTS & RECORDKEEPING`,
      ...attachmentNames.map((a) => `• ${a}`),
      ``,
      `ADMIN RECORD REFERENCE`,
      `Open in Board Administration Portal → Resident Requests → ${input.referenceNumber}`,
      ``,
      `Note: This message is routed via the HOA's authenticated sending account with Reply-To set to the homeowner's email address. Restricted gate credentials are never included in ordinary notification emails.`,
    ].join("\n");

    const homeownerBody = [
      `Hello ${input.homeownerName},`,
      ``,
      `We have received your ${input.typeLabel} submission for ${input.propertyAddress}.`,
      ``,
      `Reference Number: ${input.referenceNumber}`,
      `Submitted: ${formattedDate}`,
      `Routed To: ${destination}`,
      `Current Status: Pending HOA Review`,
      ``,
      `WHAT HAPPENS NEXT`,
      `A volunteer member of the TRACC Board of Directors or relevant committee will review your request and follow up by email. Please reference ${input.referenceNumber} in any follow-up correspondence.`,
      ``,
      `IMPORTANT REMINDERS`,
      `• Submitting an online request does not automatically approve access changes, pool reservations, or architectural modifications.`,
      `• This is a demonstration preview — no real email has been transmitted.`,
      ``,
      `Warm regards,`,
      `The Reserve at Cypress Creek Community Association (TRACC)`,
    ].join("\n");

    const providerNote =
      "Simulated preview only. In production, messages would be sent from the HOA's authenticated server-side Yahoo SMTP account (or alternative provider) with Reply-To set to the homeowner—never spoofing the homeowner's email as the From address.";

    return {
      boardEmail: {
        to: destination,
        from: `TRACC Website Notifications <${input.routing.generalDestination}>`,
        replyTo: `${input.homeownerName} <${input.email}>`,
        subject: `[${input.referenceNumber}] ${input.typeLabel} — ${input.propertyAddress}`,
        body: boardBody,
        attachments: attachmentNames,
        generatedAt: input.submittedAt,
        providerNote,
      },
      homeownerEmail: {
        to: `${input.homeownerName} <${input.email}>`,
        from: `The Reserve at Cypress Creek HOA <${input.routing.generalDestination}>`,
        replyTo: destination,
        subject: `Request Received [${input.referenceNumber}]: ${input.typeLabel}`,
        body: homeownerBody,
        attachments: [`${input.referenceNumber}-Request-Summary.pdf`],
        generatedAt: input.submittedAt,
        providerNote,
      },
    };
  }
}

export const emailService: EmailProvider = new SimulatedEmailProvider();
