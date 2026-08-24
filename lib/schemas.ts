import { z } from "zod";

const serviceSchema = z.enum([
  "corporate-training",
  "course-guidance",
  "private-consultation",
  "automation-discovery",
  "other",
]);

const scoreBreakdownSchema = z.object({
  contact: z.number().int().min(0).max(20),
  fit: z.number().int().min(0).max(20),
  urgency: z.number().int().min(0).max(20),
  scale: z.number().int().min(0).max(20),
  intent: z.number().int().min(0).max(20),
});

export const leadSchema = z.object({
  id: z.string().uuid(),
  sessionId: z.string().uuid(),
  name: z.string().max(100).nullable(),
  email: z.string().email().max(180).nullable(),
  phone: z.string().max(40).nullable(),
  company: z.string().max(140).nullable(),
  serviceInterest: serviceSchema.nullable(),
  teamSize: z.number().int().min(1).max(100000).nullable(),
  budget: z.string().max(100).nullable(),
  timeline: z.string().max(100).nullable(),
  primaryGoal: z.string().max(600).nullable(),
  source: z.string().max(80),
  score: z.number().int().min(0).max(100),
  scoreBreakdown: scoreBreakdownSchema,
  temperature: z.enum(["cold", "warm", "hot"]),
  status: z.enum([
    "new",
    "qualifying",
    "qualified",
    "appointment_booked",
    "human_handoff",
    "closed",
  ]),
  recommendedService: z.string().max(160).nullable(),
  nextAction: z.string().max(240),
  summary: z.string().max(1200).nullable(),
  handoffReason: z.string().max(500).nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

const messageSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(2000),
  createdAt: z.string().datetime(),
});

const slotSchema = z.object({
  id: z.string().min(1).max(120),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  label: z.string().max(120),
  timezone: z.literal("Asia/Karachi"),
});

export const chatRequestSchema = z.object({
  sessionId: z.string().uuid(),
  message: z.string().trim().min(1).max(1500),
  messages: z.array(messageSchema).max(24),
  lead: leadSchema,
  availableSlots: z.array(slotSchema).max(10),
});

export const followUpRequestSchema = z.object({
  leadId: z.string().uuid(),
  channel: z.enum(["email", "whatsapp"]),
  tone: z.enum(["concise", "warm", "professional"]).default("professional"),
});

export const loginSchema = z.object({
  password: z.string().min(1).max(200),
});

export const leadStatusUpdateSchema = z.object({
  status: z.enum([
    "new",
    "qualifying",
    "qualified",
    "appointment_booked",
    "human_handoff",
    "closed",
  ]),
});
