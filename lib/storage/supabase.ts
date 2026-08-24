import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  AppointmentRecord,
  ChatMessage,
  LeadRecord,
  LeadStatus,
  ScoreBreakdown,
} from "@/lib/types";
import type { LeadStore } from "@/lib/storage/types";

type Row = Record<string, unknown>;

function leadToRow(lead: LeadRecord) {
  return {
    id: lead.id,
    session_id: lead.sessionId,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    service_interest: lead.serviceInterest,
    team_size: lead.teamSize,
    budget: lead.budget,
    timeline: lead.timeline,
    primary_goal: lead.primaryGoal,
    source: lead.source,
    score: lead.score,
    score_breakdown: lead.scoreBreakdown,
    temperature: lead.temperature,
    status: lead.status,
    recommended_service: lead.recommendedService,
    next_action: lead.nextAction,
    summary: lead.summary,
    handoff_reason: lead.handoffReason,
    created_at: lead.createdAt,
    updated_at: lead.updatedAt,
  };
}

function rowToLead(row: Row): LeadRecord {
  return {
    id: String(row.id),
    sessionId: String(row.session_id),
    name: (row.name as string | null) ?? null,
    email: (row.email as string | null) ?? null,
    phone: (row.phone as string | null) ?? null,
    company: (row.company as string | null) ?? null,
    serviceInterest: (row.service_interest as LeadRecord["serviceInterest"]) ?? null,
    teamSize: (row.team_size as number | null) ?? null,
    budget: (row.budget as string | null) ?? null,
    timeline: (row.timeline as string | null) ?? null,
    primaryGoal: (row.primary_goal as string | null) ?? null,
    source: String(row.source ?? "website"),
    score: Number(row.score ?? 0),
    scoreBreakdown: (row.score_breakdown as ScoreBreakdown) ?? {
      contact: 0,
      fit: 0,
      urgency: 0,
      scale: 0,
      intent: 0,
    },
    temperature: (row.temperature as LeadRecord["temperature"]) ?? "cold",
    status: (row.status as LeadRecord["status"]) ?? "new",
    recommendedService: (row.recommended_service as string | null) ?? null,
    nextAction: String(row.next_action ?? "Continue qualification"),
    summary: (row.summary as string | null) ?? null,
    handoffReason: (row.handoff_reason as string | null) ?? null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function appointmentToRow(appointment: AppointmentRecord) {
  return {
    id: appointment.id,
    lead_id: appointment.leadId,
    starts_at: appointment.startsAt,
    ends_at: appointment.endsAt,
    timezone: appointment.timezone,
    status: appointment.status,
    notes: appointment.notes,
    created_at: appointment.createdAt,
  };
}

function rowToAppointment(row: Row): AppointmentRecord {
  return {
    id: String(row.id),
    leadId: String(row.lead_id),
    startsAt: String(row.starts_at),
    endsAt: String(row.ends_at),
    timezone: String(row.timezone),
    status: row.status as AppointmentRecord["status"],
    notes: (row.notes as string | null) ?? null,
    createdAt: String(row.created_at),
  };
}

export class SupabaseLeadStore implements LeadStore {
  mode = "supabase" as const;
  private client: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.client = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  async upsertLead(lead: LeadRecord) {
    const { data, error } = await this.client
      .from("leads")
      .upsert(leadToRow(lead), { onConflict: "id" })
      .select("*")
      .single();
    if (error) throw new Error(`Could not save lead: ${error.message}`);
    return rowToLead(data as Row);
  }

  async getLead(id: string) {
    const { data, error } = await this.client.from("leads").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`Could not load lead: ${error.message}`);
    return data ? rowToLead(data as Row) : null;
  }

  async listLeads() {
    const { data, error } = await this.client
      .from("leads")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(250);
    if (error) throw new Error(`Could not list leads: ${error.message}`);
    return (data ?? []).map((row) => rowToLead(row as Row));
  }

  async updateLeadStatus(id: string, status: LeadStatus) {
    const { data, error } = await this.client
      .from("leads")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(`Could not update lead: ${error.message}`);
    return data ? rowToLead(data as Row) : null;
  }

  async appendMessages(leadId: string, messages: ChatMessage[]) {
    if (!messages.length) return;
    const { error } = await this.client.from("conversation_messages").insert(
      messages.map((message) => ({
        id: message.id,
        lead_id: leadId,
        role: message.role,
        content: message.content,
        created_at: message.createdAt,
      })),
    );
    if (error) throw new Error(`Could not save messages: ${error.message}`);
  }

  async listBookedStarts(from: Date, to: Date) {
    const { data, error } = await this.client
      .from("appointments")
      .select("starts_at")
      .eq("status", "confirmed")
      .gte("starts_at", from.toISOString())
      .lte("starts_at", to.toISOString());
    if (error) throw new Error(`Could not check availability: ${error.message}`);
    return (data ?? []).map((row) => String(row.starts_at));
  }

  async createAppointment(appointment: AppointmentRecord) {
    const { data, error } = await this.client
      .from("appointments")
      .insert(appointmentToRow(appointment))
      .select("*")
      .single();
    if (error?.code === "23505") throw new Error("This appointment slot is no longer available.");
    if (error) throw new Error(`Could not create appointment: ${error.message}`);
    return rowToAppointment(data as Row);
  }

  async listAppointments(leadId?: string) {
    let query = this.client.from("appointments").select("*").order("starts_at");
    if (leadId) query = query.eq("lead_id", leadId);
    const { data, error } = await query.limit(250);
    if (error) throw new Error(`Could not list appointments: ${error.message}`);
    return (data ?? []).map((row) => rowToAppointment(row as Row));
  }
}
