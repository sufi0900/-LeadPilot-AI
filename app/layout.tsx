import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: { default: "LeadPilot AI — Lead Qualification & Appointment Agent", template: "%s | LeadPilot AI" },
  description: "A practical AI agent that qualifies inquiries, builds CRM records, scores leads and books confirmed consultation slots.",
  applicationName: "LeadPilot AI",
  keywords: ["AI lead qualification", "appointment agent", "CRM automation", "Next.js AI agent"],
  authors: [{ name: "Sufian Mustafa" }],
  openGraph: {
    type: "website",
    title: "LeadPilot AI",
    description: "From website inquiry to qualified CRM lead and confirmed appointment.",
    url: appUrl,
    siteName: "LeadPilot AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "LeadPilot AI",
    description: "Lead qualification, CRM and appointment automation in one workflow.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07120f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
