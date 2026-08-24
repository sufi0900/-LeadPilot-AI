export type ServiceKey =
  | "corporate-training"
  | "course-guidance"
  | "private-consultation"
  | "automation-discovery"
  | "other";

export type LeadTemperature = "cold" | "warm" | "hot";
export type LeadStatus =
  | "new"
  | "qualifying"
  | "qualified"
  | "appointment_booked"
  | "human_handoff"
  | "closed";

export type ScoreBreakdown = {
  contact: number;
  fit: number;
  urgency: number;
  scale: number;
  intent: number;
};

export type LeadRecord = {
  id: string;
  sessionId: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  serviceInterest: ServiceKey | null;
  teamSize: number | null;
  budget: string | null;
  timeline: string | null;
  primaryGoal: string | null;
  source: string;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  temperature: LeadTemperature;
  status: LeadStatus;
  recommendedService: string | null;
  nextAction: string;
  summary: string | null;
  handoffReason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LeadPatch = Partial<
  Pick<
    LeadRecord,
    | "name"
    | "email"
    | "phone"
    | "company"
    | "serviceInterest"
    | "teamSize"
    | "budget"
    | "timeline"
    | "primaryGoal"
    | "recommendedService"
    | "nextAction"
    | "summary"
    | "handoffReason"
    | "status"
  >
>;

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type AppointmentSlot = {
  id: string;
  startsAt: string;
  endsAt: string;
  label: string;
  timezone: "Asia/Karachi";
};

export type AppointmentRecord = {
  id: string;
  leadId: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
  status: "confirmed" | "cancelled";
  notes: string | null;
  createdAt: string;
};

export type AgentEvent = {
  id: string;
  type:
    | "intent"
    | "lead_updated"
    | "lead_scored"
    | "availability_checked"
    | "appointment_booked"
    | "human_handoff";
  label: string;
  detail?: string;
  createdAt: string;
};

export type ChatRequest = {
  sessionId: string;
  message: string;
  messages: ChatMessage[];
  lead: LeadRecord;
  availableSlots: AppointmentSlot[];
};

export type ChatResponse = {
  reply: string;
  lead: LeadRecord;
  availableSlots: AppointmentSlot[];
  appointment: AppointmentRecord | null;
  events: AgentEvent[];
  mode: "live" | "demo";
};

export type StorageMode = "supabase" | "memory";
