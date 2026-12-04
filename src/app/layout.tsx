import type { Metadata } from "next";
import { Bitter, Figtree } from "next/font/google";
import "./globals.css";
import { DemoProvider } from "@/lib/store";
import { DemoBanner } from "@/components/DemoBanner";

const bitter = Bitter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bitter",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "The Reserve at Cypress Creek | Community Website Prototype",
    template: "%s | The Reserve at Cypress Creek",
  },
  description:
    "Interactive digital modernization prototype for The Reserve at Cypress Creek Community Association (TRACC) in Cypress, Texas.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bitter.variable} ${figtree.variable}`}>
      <body className="min-h-screen flex flex-col bg-stone-50 text-stone-950">
        <DemoProvider>
          <DemoBanner />
          <div className="flex-1 flex flex-col">{children}</div>
        </DemoProvider>
      </body>
    </html>
  );
}
