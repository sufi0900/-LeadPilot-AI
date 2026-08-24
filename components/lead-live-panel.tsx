"use client";

import {
  Activity,
  Building2,
  CalendarClock,
  CheckCircle2,
  Mail,
  Phone,
  Target,
  UserRound,
  Users,
} from "lucide-react";
import { SERVICE_NAMES } from "@/lib/company";
import type { AgentEvent, AppointmentRecord, LeadRecord } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

type Props = {
  lead: LeadRecord;
  events: AgentEvent[];
  appointment: AppointmentRecord | null;
};

const breakdownLabels: Array<[keyof LeadRecord["scoreBreakdown"], string]> = [
  ["contact", "Contact"],
  ["fit", "Service fit"],
  ["urgency", "Urgency"],
  ["scale", "Scale"],
  ["intent", "Intent"],
];

function Field({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number | null }) {
  return (
    <div className="lead-field">
      <span>{icon}</span>
      <div><small>{label}</small><b>{value || "Not collected"}</b></div>
    </div>
  );
}

export function LeadLivePanel({ lead, events, appointment }: Props) {
  return (
    <aside className="live-panel" aria-label="Live CRM record">
      <div className="panel-header">
        <div><span className="eyebrow-small">Live CRM record</span><h2>{lead.name || "New visitor"}</h2></div>
        <span className={`temperature temperature-${lead.temperature}`}>{lead.temperature}</span>
      </div>

      <div className="score-card">
        <div className="score-ring" style={{ "--score": lead.score } as React.CSSProperties}>
          <b>{lead.score}</b><span>/100</span>
        </div>
        <div><span>Qualification score</span><b>{lead.status.replaceAll("_", " ")}</b><small>Rule-based, not guessed by AI</small></div>
      </div>

      <div className="lead-fields">
        <Field icon={<Target size={15} />} label="Service" value={lead.serviceInterest ? SERVICE_NAMES[lead.serviceInterest] : null} />
        <Field icon={<Building2 size={15} />} label="Company" value={lead.company} />
        <Field icon={<Users size={15} />} label="Team size" value={lead.teamSize} />
        <Field icon={<CalendarClock size={15} />} label="Timeline" value={lead.timeline} />
        <Field icon={<UserRound size={15} />} label="Name" value={lead.name} />
        <Field icon={<Mail size={15} />} label="Email" value={lead.email} />
        <Field icon={<Phone size={15} />} label="Phone" value={lead.phone} />
      </div>

      {appointment && (
        <div className="appointment-confirmed">
          <CheckCircle2 size={18} /><div><b>Appointment confirmed</b><span>{formatDateTime(appointment.startsAt)}</span></div>
        </div>
      )}

      <div className="breakdown-block">
        <div className="block-title"><span>Score evidence</span><small>5 × 20 points</small></div>
        {breakdownLabels.map(([key, label]) => (
          <div className="breakdown-row" key={key}>
            <span>{label}</span><div><i style={{ width: `${lead.scoreBreakdown[key] * 5}%` }} /></div><b>{lead.scoreBreakdown[key]}</b>
          </div>
        ))}
      </div>

      <div className="activity-block">
        <div className="block-title"><span>Agent activity</span><Activity size={15} /></div>
        <div className="activity-list">
          {events.length === 0 ? <p>No actions yet. Start the conversation.</p> : events.slice(-5).reverse().map((item) => (
            <div key={item.id}><i /><span><b>{item.label}</b>{item.detail && <small>{item.detail}</small>}</span></div>
          ))}
        </div>
      </div>
    </aside>
  );
}
