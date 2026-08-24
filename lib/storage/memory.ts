import { applyLeadScore } from "@/lib/scoring";
import type {
  AppointmentRecord,
  ChatMessage,
  LeadRecord,
  LeadStatus,
} from "@/lib/types";
import { createBlankLead } from "@/lib/utils";
import type { LeadStore } from "@/lib/storage/types";

type MemoryState = {
  leads: Map<string, LeadRecord>;
  messages: Map<string, ChatMessage[]>;
  appointments: Map<string, AppointmentRecord>;
};

const globalForMemory = globalThis as typeof globalThis & {
  __leadpilotMemory?: MemoryState;
};

function seedLead(
  id: string,
  values: Partial<LeadRecord>,
  minutesAgo: number,
): LeadRecord {
  const updatedAt = new Date(Date.now() - minutesAgo * 60_000).toISOString();
  return applyLeadScore({
    ...createBlankLead(id),
    ...values,
    id,
    sessionId: id,
    createdAt: updatedAt,
    updatedAt,
  });
}

function createMemoryState(): MemoryState {
  const leads = new Map<string, LeadRecord>();
  const examples = [
    seedLead(
      "8c20e41a-3844-45ca-a3b6-d11f49f12491",
      {
        name: "Ayesha Rahman",
        email: "ayesha@example.com",
        phone: "+92 300 0000001",
        company: "Northstar Foods",
        serviceInterest: "corporate-training",
        teamSize: 42,
        timeline: "Within 30 days",
        budget: "Budget approved after proposal",
        primaryGoal: "Improve leadership communication across two teams.",
        recommendedService: "Corporate Training Discovery",
        nextAction: "Book consultation",
        status: "qualified",
        summary: "Corporate training inquiry for 42 employees with a 30-day timeline.",
      },
      12,
    ),
    seedLead(
      "e479dacf-a77b-46c8-b112-bec62d0c05ad",
      {
        name: "Bilal Ahmed",
        email: "bilal@example.com",
        serviceInterest: "automation-discovery",
        company: "Vertex Estates",
        teamSize: 9,
        timeline: "Exploring this quarter",
        primaryGoal: "Automate WhatsApp inquiries and CRM follow-ups.",
        recommendedService: "AI Automation Discovery",
        nextAction: "Collect budget range",
        summary: "Real-estate team exploring WhatsApp lead automation.",
      },
      55,
    ),
    seedLead(
      "646bc109-f547-4dfa-b0e2-c58c1f66d6bc",
      {
        name: "Sara Noor",
        phone: "+92 300 0000003",
        serviceInterest: "course-guidance",
        primaryGoal: "Compare NLP and communication-development programs.",
        timeline: "No rush, currently exploring",
        recommendedService: "Course Guidance",
        nextAction: "Share program overview",
        summary: "Early-stage course inquiry requiring program guidance.",
      },
      180,
    ),
  ];
  examples.forEach((lead) => leads.set(lead.id, lead));
  return { leads, messages: new Map(), appointments: new Map() };
}

const state = globalForMemory.__leadpilotMemory ?? createMemoryState();
globalForMemory.__leadpilotMemory = state;

export class MemoryLeadStore implements LeadStore {
  mode = "memory" as const;

  async upsertLead(lead: LeadRecord) {
    state.leads.set(lead.id, structuredClone(lead));
    return lead;
  }

  async getLead(id: string) {
    const lead = state.leads.get(id);
    return lead ? structuredClone(lead) : null;
  }

  async listLeads() {
    return [...state.leads.values()]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((lead) => structuredClone(lead));
  }

  async updateLeadStatus(id: string, status: LeadStatus) {
    const lead = state.leads.get(id);
    if (!lead) return null;
    const updated = { ...lead, status, updatedAt: new Date().toISOString() };
    state.leads.set(id, updated);
    return structuredClone(updated);
  }

  async appendMessages(leadId: string, messages: ChatMessage[]) {
    const current = state.messages.get(leadId) ?? [];
    state.messages.set(leadId, [...current, ...structuredClone(messages)]);
  }

  async listBookedStarts(from: Date, to: Date) {
    return [...state.appointments.values()]
      .filter((item) => {
        const value = new Date(item.startsAt).getTime();
        return item.status === "confirmed" && value >= from.getTime() && value <= to.getTime();
      })
      .map((item) => item.startsAt);
  }

  async createAppointment(appointment: AppointmentRecord) {
    const clash = [...state.appointments.values()].some(
      (item) => item.status === "confirmed" && item.startsAt === appointment.startsAt,
    );
    if (clash) throw new Error("This appointment slot is no longer available.");
    state.appointments.set(appointment.id, structuredClone(appointment));
    return appointment;
  }

  async listAppointments(leadId?: string) {
    return [...state.appointments.values()]
      .filter((item) => !leadId || item.leadId === leadId)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
      .map((item) => structuredClone(item));
  }
}
