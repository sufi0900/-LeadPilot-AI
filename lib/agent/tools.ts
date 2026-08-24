import type OpenAI from "openai";
import { z } from "zod";
import { SERVICE_NAMES } from "@/lib/company";
import { emitAutomationEvent } from "@/lib/n8n";
import { applyLeadScore } from "@/lib/scoring";
import { generateAvailableSlots, isExplicitBookingConfirmation } from "@/lib/slots";
import type { LeadStore } from "@/lib/storage";
import type {
  AgentEvent,
  AppointmentRecord,
  AppointmentSlot,
  LeadRecord,
  ServiceKey,
} from "@/lib/types";

const nullableString = { type: ["string", "null"] } as const;

export const AGENT_TOOLS: OpenAI.Responses.Tool[] = [
  {
    type: "function",
    name: "update_lead",
    description: "Save newly stated visitor details and recalculate the deterministic lead score.",
    strict: true,
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        name: { ...nullableString, description: "Visitor's full name, or null if not newly stated." },
        email: { ...nullableString, description: "Visitor's email, or null if not newly stated." },
        phone: { ...nullableString, description: "Visitor's phone, or null if not newly stated." },
        company: { ...nullableString, description: "Company name, or null if not newly stated." },
        service_interest: {
          type: ["string", "null"],
          enum: [
            "corporate-training",
            "course-guidance",
            "private-consultation",
            "automation-discovery",
            "other",
            null,
          ],
        },
        team_size: { type: ["integer", "null"], description: "Team size, or null." },
        budget: { ...nullableString, description: "Budget range/readiness in the visitor's words, or null." },
        timeline: { ...nullableString, description: "Desired timeline in the visitor's words, or null." },
        primary_goal: { ...nullableString, description: "Concise primary goal, or null." },
      },
      required: [
        "name",
        "email",
        "phone",
        "company",
        "service_interest",
        "team_size",
        "budget",
        "timeline",
        "primary_goal",
      ],
    },
  },
  {
    type: "function",
    name: "check_availability",
    description: "Get real open consultation slots after the visitor expresses booking intent.",
    strict: true,
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        timezone: { type: "string", enum: ["Asia/Karachi"] },
        preferred_window: { ...nullableString, description: "Visitor's preferred day/time, or null." },
      },
      required: ["timezone", "preferred_window"],
    },
  },
  {
    type: "function",
    name: "confirm_appointment",
    description: "Book an offered slot only after the visitor explicitly confirms it.",
    strict: true,
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        slot_id: { type: "string", description: "Exact slot ID previously returned by check_availability." },
        contact_name: { type: "string" },
        email: { type: "string" },
        notes: { ...nullableString },
      },
      required: ["slot_id", "contact_name", "email", "notes"],
    },
  },
  {
    type: "function",
    name: "request_human_handoff",
    description: "Route a sensitive, uncertain, complaint, crisis or explicitly human-requested inquiry.",
    strict: true,
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        reason: { type: "string" },
        priority: { type: "string", enum: ["normal", "high", "urgent"] },
      },
      required: ["reason", "priority"],
    },
  },
];

const updateLeadArgs = z.object({
  name: z.string().max(100).nullable(),
  email: z.string().email().max(180).nullable(),
  phone: z.string().max(40).nullable(),
  company: z.string().max(140).nullable(),
  service_interest: z
    .enum([
      "corporate-training",
      "course-guidance",
      "private-consultation",
      "automation-discovery",
      "other",
    ])
    .nullable(),
  team_size: z.number().int().min(1).max(100000).nullable(),
  budget: z.string().max(100).nullable(),
  timeline: z.string().max(100).nullable(),
  primary_goal: z.string().max(600).nullable(),
});

const availabilityArgs = z.object({
  timezone: z.literal("Asia/Karachi"),
  preferred_window: z.string().max(100).nullable(),
});

const appointmentArgs = z.object({
  slot_id: z.string().max(120),
  contact_name: z.string().min(2).max(100),
  email: z.string().email().max(180),
  notes: z.string().max(500).nullable(),
});

const handoffArgs = z.object({
  reason: z.string().min(3).max(500),
  priority: z.enum(["normal", "high", "urgent"]),
});

export type AgentToolContext = {
  lead: LeadRecord;
  store: LeadStore;
  lastUserMessage: string;
  availableSlots: AppointmentSlot[];
  appointment: AppointmentRecord | null;
  events: AgentEvent[];
};

function event(type: AgentEvent["type"], label: string, detail?: string): AgentEvent {
  return { id: crypto.randomUUID(), type, label, detail, createdAt: new Date().toISOString() };
}

function mergeNewFacts(lead: LeadRecord, values: z.infer<typeof updateLeadArgs>) {
  const compact = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== null));
  const serviceInterest = compact.service_interest as ServiceKey | undefined;
  const merged: LeadRecord = {
    ...lead,
    name: (compact.name as string | undefined) ?? lead.name,
    email: (compact.email as string | undefined) ?? lead.email,
    phone: (compact.phone as string | undefined) ?? lead.phone,
    company: (compact.company as string | undefined) ?? lead.company,
    serviceInterest: serviceInterest ?? lead.serviceInterest,
    teamSize: (compact.team_size as number | undefined) ?? lead.teamSize,
    budget: (compact.budget as string | undefined) ?? lead.budget,
    timeline: (compact.timeline as string | undefined) ?? lead.timeline,
    primaryGoal: (compact.primary_goal as string | undefined) ?? lead.primaryGoal,
    recommendedService:
      (serviceInterest && SERVICE_NAMES[serviceInterest]) || lead.recommendedService,
    nextAction: lead.nextAction,
  };
  const scored = applyLeadScore(merged);
  return {
    ...scored,
    nextAction: scored.score >= 70 ? "Offer a consultation" : "Continue qualification",
    summary: [
      scored.serviceInterest ? SERVICE_NAMES[scored.serviceInterest] : null,
      scored.company ? `for ${scored.company}` : null,
      scored.teamSize ? `(${scored.teamSize} people)` : null,
      scored.primaryGoal,
    ]
      .filter(Boolean)
      .join(" — ") || null,
  };
}

export async function executeAgentTool(
  name: string,
  rawArguments: string,
  context: AgentToolContext,
) {
  const parsed = JSON.parse(rawArguments) as unknown;

  if (name === "update_lead") {
    const args = updateLeadArgs.parse(parsed);
    const previousScore = context.lead.score;
    context.lead = mergeNewFacts(context.lead, args);
    await context.store.upsertLead(context.lead);
    context.events.push(event("lead_updated", "CRM fields updated"));
    context.events.push(
      event("lead_scored", `Lead score recalculated: ${context.lead.score}/100`),
    );
    if (previousScore < 70 && context.lead.score >= 70) {
      await emitAutomationEvent({
        event: "lead.qualified",
        occurredAt: new Date().toISOString(),
        data: context.lead,
      });
    }
    return JSON.stringify({
      success: true,
      lead: context.lead,
      message: "Lead facts saved and score recalculated deterministically.",
    });
  }

  if (name === "check_availability") {
    availabilityArgs.parse(parsed);
    const now = new Date();
    const booked = await context.store.listBookedStarts(
      now,
      new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
    );
    context.availableSlots = generateAvailableSlots(booked);
    context.events.push(
      event("availability_checked", `${context.availableSlots.length} live slots found`),
    );
    return JSON.stringify({ success: true, slots: context.availableSlots });
  }

  if (name === "confirm_appointment") {
    const args = appointmentArgs.parse(parsed);
    if (!isExplicitBookingConfirmation(context.lastUserMessage)) {
      return JSON.stringify({
        success: false,
        reason: "Explicit visitor confirmation is required before booking.",
      });
    }
    const slot = context.availableSlots.find((item) => item.id === args.slot_id);
    if (!slot) {
      return JSON.stringify({
        success: false,
        reason: "The selected slot was not offered or is stale. Check availability again.",
      });
    }
    context.lead = applyLeadScore({
      ...context.lead,
      name: args.contact_name,
      email: args.email,
      status: "appointment_booked",
      nextAction: "Prepare for consultation",
      updatedAt: new Date().toISOString(),
    });
    await context.store.upsertLead(context.lead);
    const appointment: AppointmentRecord = {
      id: crypto.randomUUID(),
      leadId: context.lead.id,
      startsAt: slot.startsAt,
      endsAt: slot.endsAt,
      timezone: slot.timezone,
      status: "confirmed",
      notes: args.notes,
      createdAt: new Date().toISOString(),
    };
    context.appointment = await context.store.createAppointment(appointment);
    context.availableSlots = [];
    context.events.push(event("appointment_booked", `Appointment booked for ${slot.label}`));
    await emitAutomationEvent({
      event: "appointment.created",
      occurredAt: new Date().toISOString(),
      data: { lead: context.lead, appointment: context.appointment },
    });
    return JSON.stringify({ success: true, appointment: context.appointment, lead: context.lead });
  }

  if (name === "request_human_handoff") {
    const args = handoffArgs.parse(parsed);
    context.lead = {
      ...context.lead,
      status: "human_handoff",
      handoffReason: args.reason,
      nextAction: `Human follow-up (${args.priority} priority)`,
      updatedAt: new Date().toISOString(),
    };
    await context.store.upsertLead(context.lead);
    context.events.push(event("human_handoff", "Conversation routed to a human", args.reason));
    await emitAutomationEvent({
      event: "lead.handoff",
      occurredAt: new Date().toISOString(),
      data: { lead: context.lead, priority: args.priority, reason: args.reason },
    });
    return JSON.stringify({ success: true, status: "human_handoff", priority: args.priority });
  }

  throw new Error(`Unknown agent tool: ${name}`);
}
