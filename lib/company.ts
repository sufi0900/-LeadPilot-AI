import type { ServiceKey } from "@/lib/types";

export const COMPANY = {
  name: process.env.NEXT_PUBLIC_COMPANY_NAME || "Mind Power Artists",
  timezone: "Asia/Karachi" as const,
  location: "Gulberg Greens, Islamabad",
  consultationMinutes: 30,
  services: [
    {
      key: "corporate-training" as ServiceKey,
      name: "Corporate Training",
      summary:
        "Programs for leadership, communication, performance mindset, resilience and team development.",
      idealFor: "Organizations, HR teams, sales teams and business leaders.",
    },
    {
      key: "course-guidance" as ServiceKey,
      name: "Course Guidance",
      summary:
        "Guidance for NLP, mind-sciences, hypnotherapy and personal-development learning programs.",
      idealFor: "Individuals comparing programs, formats and learning outcomes.",
    },
    {
      key: "private-consultation" as ServiceKey,
      name: "Private Consultation",
      summary:
        "A human-led discovery conversation for personal goals and service suitability.",
      idealFor: "People who need confidential, human guidance before choosing a service.",
    },
    {
      key: "automation-discovery" as ServiceKey,
      name: "AI Automation Discovery",
      summary:
        "A discovery call to map lead handling, CRM, appointment and follow-up automation opportunities.",
      idealFor: "Businesses exploring a practical AI workflow or MVP.",
    },
    {
      key: "other" as ServiceKey,
      name: "General Inquiry",
      summary: "An inquiry that needs human review before it can be matched to a listed service.",
      idealFor: "Visitors whose needs do not fit the current service catalog.",
    },
  ],
};

export const SERVICE_NAMES = Object.fromEntries(
  COMPANY.services.map((service) => [service.key, service.name]),
) as Record<ServiceKey, string>;

export const SAFE_SERVICE_BOUNDARY = `
The assistant provides service information, lead qualification and scheduling only.
It must not diagnose, treat, promise a cure, provide crisis counseling, or make medical or mental-health claims.
Sensitive health, crisis, legal, payment-dispute and complaint messages must be routed to a qualified human.
If there is imminent danger, advise the person to contact local emergency services or a trusted person immediately.
`;
