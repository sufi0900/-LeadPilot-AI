import type {
  AppointmentRecord,
  ChatMessage,
  LeadRecord,
  LeadStatus,
  StorageMode,
} from "@/lib/types";

export interface LeadStore {
  mode: StorageMode;
  upsertLead(lead: LeadRecord): Promise<LeadRecord>;
  getLead(id: string): Promise<LeadRecord | null>;
  listLeads(): Promise<LeadRecord[]>;
  updateLeadStatus(id: string, status: LeadStatus): Promise<LeadRecord | null>;
  appendMessages(leadId: string, messages: ChatMessage[]): Promise<void>;
  listBookedStarts(from: Date, to: Date): Promise<string[]>;
  createAppointment(
    appointment: AppointmentRecord,
  ): Promise<AppointmentRecord>;
  listAppointments(leadId?: string): Promise<AppointmentRecord[]>;
}
