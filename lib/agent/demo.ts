import { SERVICE_NAMES } from "@/lib/company";
import { emitAutomationEvent } from "@/lib/n8n";
import { applyLeadScore } from "@/lib/scoring";
import { generateAvailableSlots, isExplicitBookingConfirmation } from "@/lib/slots";
import type { LeadStore } from "@/lib/storage";
import type {
  AgentEvent,
  AppointmentRecord,
  ChatRequest,
  ChatResponse,
  LeadRecord,
  ServiceKey,
} from "@/lib/types";

function detectService(message: string): ServiceKey | null {
  if (/corporate|employee|team training|leadership/.test(message)) return "corporate-training";
  if (/automation|crm|whatsapp|workflow|n8n/.test(message)) return "automation-discovery";
  if (/course|nlp|hypnotherapy|learn|certification/.test(message)) return "course-guidance";
  if (/consultation|personal|private session/.test(message)) return "private-consultation";
  return null;
}

function extractFacts(message: string, lead: LeadRecord) {
  const lower = message.toLowerCase();
  const email = message.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? null;
  const phone = message.match(/(?:\+?92|0)?3\d{2}[\s-]?\d{7}/)?.[0] ?? null;
  const size = message.match(/(?:team|employees?|people|staff)(?:\s+of)?\s*(\d{1,5})/i)?.[1];
  const name =
    message
      .match(/(?:my name is|i am|i'm)\s+([a-z][a-z .'-]{1,50}?)(?=\s+(?:and|my\b)|[,.;]|$)/i)?.[1]
      ?.trim() ?? null;
  const serviceInterest = detectService(lower) ?? lead.serviceInterest;
  const timelineMatch = lower.match(/(this week|within \d+ days?|this month|next month|this quarter|no rush|asap)/)?.[0];
  const company = message.match(/(?:company is|from|at)\s+([A-Z][A-Za-z0-9 &.-]{2,60})/)?.[1]?.trim() ?? null;
  const budget = /budget/.test(lower) ? message.slice(0, 100) : null;
  const hasGoal = message.length > 24 && !/^[\w.+-]+@[\w.-]+$/.test(message.trim());

  const merged: LeadRecord = {
    ...lead,
    name: name ?? lead.name,
    email: email ?? lead.email,
    phone: phone ?? lead.phone,
    company: company ?? lead.company,
    serviceInterest,
    teamSize: size ? Number(size) : lead.teamSize,
    timeline: timelineMatch ?? lead.timeline,
    budget: budget ?? lead.budget,
    primaryGoal: hasGoal && !lead.primaryGoal ? message.slice(0, 400) : lead.primaryGoal,
    recommendedService: serviceInterest ? SERVICE_NAMES[serviceInterest] : lead.recommendedService,
    updatedAt: new Date().toISOString(),
  };
  const scored = applyLeadScore(merged);
  return {
    ...scored,
    nextAction: scored.score >= 70 ? "Offer a consultation" : "Continue qualification",
    summary: scored.primaryGoal,
  };
}

function nextQuestion(lead: LeadRecord) {
  if (!lead.serviceInterest) return "Which service are you exploring: corporate training, course guidance, a private consultation, or AI automation?";
  if (!lead.primaryGoal) return "What outcome would you most like to achieve?";
  if (
    ["corporate-training", "automation-discovery"].includes(lead.serviceInterest) &&
    !lead.teamSize
  ) {
    return "Approximately how many people are involved in this project or team?";
  }
  if (!lead.timeline) return "What timeline are you working with?";
  if (!lead.name) return "May I have your name so I can prepare the inquiry record?";
  if (!lead.email) return "What email should we use for the consultation details?";
  return "Your inquiry is qualified. Would you like me to show the next available consultation times?";
}

function activity(type: AgentEvent["type"], label: string): AgentEvent {
  return { id: crypto.randomUUID(), type, label, createdAt: new Date().toISOString() };
}

export async function runDemoAgent(
  request: ChatRequest,
  store: LeadStore,
): Promise<ChatResponse> {
  const lower = request.message.toLowerCase();
  const events = [activity("intent", "Inquiry analyzed")];
  let lead = extractFacts(request.message, request.lead);
  let slots = request.availableSlots;
  let appointment: AppointmentRecord | null = null;
  let reply = "";

  if (/suicid|self.?harm|emergency|diagnos|cure|complaint|speak to (a )?human/.test(lower)) {
    lead = {
      ...lead,
      status: "human_handoff",
      handoffReason: "Sensitive or explicitly human-requested inquiry",
      nextAction: "Urgent human review",
      updatedAt: new Date().toISOString(),
    };
    events.push(activity("human_handoff", "Conversation routed to a human"));
    reply = /suicid|self.?harm|emergency/.test(lower)
      ? "I’m not able to provide crisis or medical support. Please contact local emergency services or a trusted person immediately; I’ve also marked this for urgent human review."
      : "This needs a human response rather than automation. I’ve marked the conversation for follow-up by the team.";
    await emitAutomationEvent({
      event: "lead.handoff",
      occurredAt: new Date().toISOString(),
      data: { lead, priority: "urgent" },
    });
  } else {
    events.push(activity("lead_updated", "CRM fields updated"));
    events.push(activity("lead_scored", `Lead score recalculated: ${lead.score}/100`));
    const requestedSlots = /appointment|book|schedule|available|show.*time|consultation times/.test(lower);
    if (requestedSlots) {
      const now = new Date();
      const booked = await store.listBookedStarts(
        now,
        new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      );
      slots = generateAvailableSlots(booked);
      events.push(activity("availability_checked", `${slots.length} live slots found`));
      reply = "I found the next available 30-minute consultation times. Choose one below and I’ll ask for final confirmation.";
    }

    const selected = slots.find(
      (slot) => lower.includes(slot.id.toLowerCase()) || lower.includes(slot.label.toLowerCase()),
    );
    if (selected && isExplicitBookingConfirmation(request.message) && lead.name && lead.email) {
      appointment = await store.createAppointment({
        id: crypto.randomUUID(),
        leadId: lead.id,
        startsAt: selected.startsAt,
        endsAt: selected.endsAt,
        timezone: selected.timezone,
        status: "confirmed",
        notes: lead.primaryGoal,
        createdAt: new Date().toISOString(),
      });
      lead = {
        ...lead,
        status: "appointment_booked",
        nextAction: "Prepare for consultation",
        updatedAt: new Date().toISOString(),
      };
      slots = [];
      events.push(activity("appointment_booked", `Appointment booked for ${selected.label}`));
      reply = `Your consultation is confirmed for ${selected.label} (Pakistan time). The team can now follow up using ${lead.email}.`;
      await emitAutomationEvent({
        event: "appointment.created",
        occurredAt: new Date().toISOString(),
        data: { lead, appointment },
      });
    } else if (!reply) {
      reply = nextQuestion(lead);
    }
  }

  await store.upsertLead(lead);
  return { reply, lead, availableSlots: slots, appointment, events, mode: "demo" };
}
