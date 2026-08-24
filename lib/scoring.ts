import type {
  LeadRecord,
  LeadTemperature,
  ScoreBreakdown,
} from "@/lib/types";

const clamp = (value: number) => Math.max(0, Math.min(20, Math.round(value)));

function urgencyScore(timeline: string | null) {
  if (!timeline) return 0;
  const value = timeline.toLowerCase();
  if (/immediately|urgent|this week|7 day|asap/.test(value)) return 20;
  if (/two week|14 day|this month|30 day/.test(value)) return 16;
  if (/1.?3 month|quarter|next month/.test(value)) return 11;
  if (/later|exploring|no rush|someday/.test(value)) return 5;
  return 8;
}

function scaleScore(lead: LeadRecord) {
  if (lead.serviceInterest === "private-consultation" || lead.serviceInterest === "course-guidance") {
    return lead.primaryGoal ? 15 : 8;
  }
  if (!lead.teamSize) return lead.company ? 7 : 0;
  if (lead.teamSize >= 100) return 20;
  if (lead.teamSize >= 30) return 17;
  if (lead.teamSize >= 10) return 13;
  if (lead.teamSize >= 2) return 9;
  return 5;
}

export function calculateLeadScore(lead: LeadRecord): {
  score: number;
  breakdown: ScoreBreakdown;
  temperature: LeadTemperature;
} {
  const contact = clamp(
    (lead.name ? 5 : 0) +
      (lead.email ? 5 : 0) +
      (lead.phone ? 5 : 0) +
      (lead.company ? 5 : 0),
  );
  const fit = clamp((lead.serviceInterest ? 10 : 0) + (lead.primaryGoal ? 10 : 0));
  const urgency = clamp(urgencyScore(lead.timeline));
  const scale = clamp(scaleScore(lead));
  const intent = clamp(
    (lead.budget ? 8 : 0) +
      (/appointment|consultation|book|call/i.test(lead.nextAction) ? 12 : lead.recommendedService ? 6 : 0),
  );
  const breakdown = { contact, fit, urgency, scale, intent };
  const score = Object.values(breakdown).reduce((total, value) => total + value, 0);
  const temperature: LeadTemperature = score >= 75 ? "hot" : score >= 45 ? "warm" : "cold";

  return { score, breakdown, temperature };
}

export function applyLeadScore(lead: LeadRecord): LeadRecord {
  const { score, breakdown, temperature } = calculateLeadScore(lead);
  const status =
    lead.status === "appointment_booked" || lead.status === "human_handoff"
      ? lead.status
      : score >= 70
        ? "qualified"
        : score > 0
          ? "qualifying"
          : "new";

  return {
    ...lead,
    score,
    scoreBreakdown: breakdown,
    temperature,
    status,
    updatedAt: new Date().toISOString(),
  };
}
