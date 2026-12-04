// Zero-dependency lightweight PDF 1.4 generator for completed TRACC resident request summaries.
// Produces a clean, spec-compliant, downloadable PDF record without inflating the JS bundle.

function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapLine(text: string, maxChars = 84): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += " " + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

export interface PdfSummaryInput {
  referenceNumber: string;
  title: string;
  submittedAt: string;
  homeownerName: string;
  propertyAddress: string;
  email: string;
  phone: string;
  routedTo: string;
  details: Record<string, string>;
  attachments: string[];
}

export function buildRequestSummaryPdfBytes(input: PdfSummaryInput): Uint8Array {
  const lines: { text: string; bold?: boolean; size?: number }[] = [
    { text: "THE RESERVE AT CYPRESS CREEK COMMUNITY ASSOCIATION (TRACC)", bold: true, size: 12 },
    { text: "15215 Springhill Bend Lane, Cypress, TX 77429  |  Interactive Modernization Demo", size: 9 },
    { text: "------------------------------------------------------------------------------------", size: 9 },
    { text: `${input.title.toUpperCase()} — DIGITAL REQUEST RECORD`, bold: true, size: 11 },
    { text: `Reference Number: ${input.referenceNumber}    Status: Pending HOA Review (Demo)`, size: 10 },
    { text: `Submitted: ${new Date(input.submittedAt).toLocaleString("en-US")}`, size: 9 },
    { text: `Intended Destination: ${input.routedTo}`, size: 9 },
    { text: "", size: 8 },
    { text: "HOMEOWNER INFORMATION", bold: true, size: 10 },
    { text: `Homeowner: ${input.homeownerName}`, size: 9 },
    { text: `Property Address: ${input.propertyAddress}`, size: 9 },
    { text: `Email: ${input.email}    Phone: ${input.phone || "Not provided"}`, size: 9 },
    { text: "", size: 8 },
    { text: "SUBMITTED REQUEST DETAILS", bold: true, size: 10 },
  ];

  for (const [label, value] of Object.entries(input.details)) {
    if (!value || !value.trim()) continue;
    const wrapped = wrapLine(`${label}: ${value}`, 86);
    for (const w of wrapped) {
      lines.push({ text: w, size: 9 });
    }
  }

  if (input.attachments.length > 0) {
    lines.push({ text: "", size: 8 });
    lines.push({ text: "SUPPORTING ATTACHMENTS REFERENCED", bold: true, size: 10 });
    for (const att of input.attachments) {
      for (const w of wrapLine(`- ${att}`, 86)) {
        lines.push({ text: w, size: 9 });
      }
    }
  }

  lines.push({ text: "", size: 8 });
  lines.push({
    text: "------------------------------------------------------------------------------------",
    size: 9,
  });
  lines.push({
    text: "DEMONSTRATION NOTICE: Generated locally for TRACC Board prototype review. Not delivered to the HOA.",
    size: 8,
  });

  // Paginate lines (approx 48 lines per US Letter page)
  const pages: typeof lines[] = [];
  const linesPerPage = 48;
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pages.push(lines.slice(i, i + linesPerPage));
  }

  const objects: string[] = [];
  const addObj = (body: string) => {
    objects.push(body);
    return objects.length;
  };

  const fontRegularId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const fontBoldId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

  const pageIds: number[] = [];
  const pagesPlaceholderIdx = objects.length;
  objects.push(""); // placeholder for /Pages object
  const pagesId = pagesPlaceholderIdx + 1;

  for (const pageLines of pages) {
    let stream = "BT\n";
    let y = 748;
    for (const ln of pageLines) {
      const sz = ln.size ?? 9;
      const font = ln.bold ? "/F2" : "/F1";
      stream += `${font} ${sz} Tf\n1 0 0 1 50 ${y} Tm\n(${escapePdfText(ln.text)}) Tj\n`;
      y -= sz + 5;
    }
    stream += "ET\n";
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[pagesPlaceholderIdx] = `<< /Type /Pages /Kids [${pageIds
    .map((id) => `${id} 0 R`)
    .join(" ")}] /Count ${pageIds.length} >>`;
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}

export function downloadRequestSummaryPdf(input: PdfSummaryInput) {
  const bytes = buildRequestSummaryPdfBytes(input);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${input.referenceNumber}-TRACC-Request.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
