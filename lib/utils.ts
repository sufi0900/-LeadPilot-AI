import type { LeadRecord } from "@/lib/types";

export function createBlankLead(sessionId: string): LeadRecord {
  const now = new Date().toISOString();
  return {
    id: sessionId,
    sessionId,
    name: null,
    email: null,
    phone: null,
    company: null,
    serviceInterest: null,
    teamSize: null,
    budget: null,
    timeline: null,
    primaryGoal: null,
    source: "website",
    score: 0,
    scoreBreakdown: { contact: 0, fit: 0, urgency: 0, scale: 0, intent: 0 },
    temperature: "cold",
    status: "new",
    recommendedService: null,
    nextAction: "Continue qualification",
    summary: null,
    handoffReason: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Karachi",
  }).format(new Date(value));
}

export function toInitials(name: string | null) {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
