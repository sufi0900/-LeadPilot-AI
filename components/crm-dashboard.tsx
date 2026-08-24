"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarCheck2,
  Copy,
  Flame,
  Inbox,
  LoaderCircle,
  MailPlus,
  Search,
  UsersRound,
  X,
} from "lucide-react";
import { SERVICE_NAMES } from "@/lib/company";
import type { AppointmentRecord, LeadRecord, LeadStatus } from "@/lib/types";
import { formatDateTime, toInitials } from "@/lib/utils";

type CrmPayload = {
  leads: LeadRecord[];
  appointments: AppointmentRecord[];
  mode: "memory" | "supabase";
};

const statuses: Array<{ value: "all" | LeadStatus; label: string }> = [
  { value: "all", label: "All leads" },
  { value: "new", label: "New" },
  { value: "qualifying", label: "Qualifying" },
  { value: "qualified", label: "Qualified" },
  { value: "appointment_booked", label: "Booked" },
  { value: "human_handoff", label: "Handoff" },
  { value: "closed", label: "Closed" },
];

export function CrmDashboard() {
  const [data, setData] = useState<CrmPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | LeadStatus>("all");
  const [selected, setSelected] = useState<LeadRecord | null>(null);
  const [followUp, setFollowUp] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetch("/api/leads", { cache: "no-store" })
      .then(async (response) => {
        const payload = (await response.json()) as CrmPayload & { error?: string };
        if (!response.ok) throw new Error(payload.error || "Could not load CRM data.");
        return payload;
      })
      .then(setData)
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load CRM data."));
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    const needle = query.toLowerCase();
    return data.leads.filter((lead) => {
      const matchesStatus = status === "all" || lead.status === status;
      const haystack = [lead.name, lead.company, lead.email, lead.primaryGoal, lead.recommendedService]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesStatus && (!needle || haystack.includes(needle));
    });
  }, [data, query, status]);

  const metrics = useMemo(() => {
    const leads = data?.leads ?? [];
    return {
      total: leads.length,
      hot: leads.filter((lead) => lead.temperature === "hot").length,
      qualified: leads.filter((lead) => lead.status === "qualified").length,
      booked: data?.appointments.filter((item) => item.status === "confirmed").length ?? 0,
    };
  }, [data]);

  async function updateStatus(lead: LeadRecord, nextStatus: LeadStatus) {
    const response = await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!response.ok) return;
    const payload = (await response.json()) as { lead: LeadRecord };
    setData((current) => current ? { ...current, leads: current.leads.map((item) => item.id === lead.id ? payload.lead : item) } : current);
    setSelected(payload.lead);
  }

  async function generateFollowUp() {
    if (!selected) return;
    setGenerating(true);
    setFollowUp(null);
    const response = await fetch("/api/follow-up", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ leadId: selected.id, channel: "email", tone: "professional" }),
    });
    const payload = (await response.json()) as { message?: string; error?: string };
    setGenerating(false);
    setFollowUp(payload.message || payload.error || "Could not generate a message.");
  }

  return (
    <div className="crm-wrap">
      <div className="crm-heading">
        <div><span className="section-kicker">Operations workspace</span><h1>Lead command center</h1><p>Review qualification evidence, appointments and the next best action.</p></div>
        {data && <span className="data-mode"><i /> {data.mode === "supabase" ? "Persistent CRM" : "Demo records"}</span>}
      </div>

      <div className="metric-grid">
        <div><span><UsersRound size={17} /> Total leads</span><b>{metrics.total}</b><small>Across all stages</small></div>
        <div><span><Flame size={17} /> Hot leads</span><b>{metrics.hot}</b><small>75+ qualification score</small></div>
        <div><span><ArrowUpRight size={17} /> Qualified</span><b>{metrics.qualified}</b><small>Ready for human follow-up</small></div>
        <div><span><CalendarCheck2 size={17} /> Appointments</span><b>{metrics.booked}</b><small>Confirmed consultations</small></div>
      </div>

      <div className="crm-card">
        <div className="crm-toolbar">
          <label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search leads or companies" /></label>
          <div className="filter-tabs">
            {statuses.slice(0, 5).map((item) => <button key={item.value} className={status === item.value ? "active" : ""} onClick={() => setStatus(item.value)}>{item.label}</button>)}
          </div>
        </div>

        {error ? <div className="crm-empty"><Inbox size={24} /><b>CRM unavailable</b><span>{error}</span></div> : !data ? <div className="crm-loading"><LoaderCircle className="spin" size={22} /> Loading leads…</div> : filtered.length === 0 ? <div className="crm-empty"><Inbox size={24} /><b>No matching leads</b><span>Try another search or stage.</span></div> : (
          <div className="lead-table-wrap">
            <table className="lead-table">
              <thead><tr><th>Lead</th><th>Service</th><th>Score</th><th>Status</th><th>Next action</th><th>Updated</th></tr></thead>
              <tbody>
                {filtered.map((lead) => (
                  <tr key={lead.id} onClick={() => { setSelected(lead); setFollowUp(null); }} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") setSelected(lead); }}>
                    <td><div className="lead-person"><span>{toInitials(lead.name)}</span><div><b>{lead.name || "Anonymous visitor"}</b><small>{lead.company || lead.email || "Website inquiry"}</small></div></div></td>
                    <td>{lead.serviceInterest ? SERVICE_NAMES[lead.serviceInterest] : "Unclassified"}</td>
                    <td><span className={`table-score score-${lead.temperature}`}>{lead.score}</span></td>
                    <td><span className={`status-pill status-${lead.status}`}>{lead.status.replaceAll("_", " ")}</span></td>
                    <td>{lead.nextAction}</td>
                    <td>{formatDateTime(lead.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="drawer-backdrop" onClick={() => setSelected(null)}>
          <aside className="lead-drawer" onClick={(event) => event.stopPropagation()} aria-label="Lead details">
            <button className="drawer-close" onClick={() => setSelected(null)}><X size={18} /><span className="sr-only">Close</span></button>
            <div className="drawer-person"><span>{toInitials(selected.name)}</span><div><small>Lead profile</small><h2>{selected.name || "Anonymous visitor"}</h2><p>{selected.company || selected.email || "Website inquiry"}</p></div></div>
            <div className="drawer-score"><b>{selected.score}</b><div><span>Qualification score</span><small>{selected.temperature} intent · {selected.status.replaceAll("_", " ")}</small></div></div>
            <div className="drawer-grid">
              <div><small>Service</small><b>{selected.serviceInterest ? SERVICE_NAMES[selected.serviceInterest] : "Unclassified"}</b></div>
              <div><small>Timeline</small><b>{selected.timeline || "Not collected"}</b></div>
              <div><small>Team size</small><b>{selected.teamSize || "Not collected"}</b></div>
              <div><small>Budget</small><b>{selected.budget || "Not collected"}</b></div>
            </div>
            <div className="drawer-section"><small>Primary goal</small><p>{selected.primaryGoal || "No goal captured yet."}</p></div>
            <div className="drawer-section"><small>Next action</small><p>{selected.nextAction}</p></div>
            <label className="status-select">Update stage<select value={selected.status} onChange={(event) => updateStatus(selected, event.target.value as LeadStatus)}>{statuses.filter((item) => item.value !== "all").map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}</select></label>
            <button className="button button-primary button-wide" onClick={generateFollowUp} disabled={generating}><MailPlus size={16} /> {generating ? "Generating…" : "Generate follow-up"}</button>
            {followUp && <div className="follow-up-box"><div><b>Draft message</b><button onClick={() => navigator.clipboard.writeText(followUp)}><Copy size={14} /> Copy</button></div><p>{followUp}</p></div>}
          </aside>
        </div>
      )}
    </div>
  );
}
