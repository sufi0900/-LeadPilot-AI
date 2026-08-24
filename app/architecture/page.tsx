import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Braces,
  CheckCircle2,
  CircleDollarSign,
  Database,
  ShieldCheck,
  Webhook,
  Wrench,
} from "lucide-react";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { CostEstimator } from "@/components/cost-estimator";

export const metadata: Metadata = {
  title: "Product Architecture",
  description: "Technical architecture, agent tools, safeguards, operating-cost model and MVP roadmap.",
};

const tools = [
  ["update_lead", "Extract and save only newly stated CRM facts."],
  ["check_availability", "Query booked appointments and return real open slots."],
  ["confirm_appointment", "Create a meeting after independent confirmation checks."],
  ["request_human_handoff", "Escalate sensitive, uncertain or explicitly human requests."],
];

export default function ArchitecturePage() {
  return (
    <section className="architecture-section">
      <div className="container">
        <div className="architecture-hero"><span className="section-kicker">Technical product view</span><h1>A focused architecture designed to grow safely.</h1><p>This page shows how a visitor message moves through the AI agent, validated business rules, CRM storage, scheduling and external automation. Each layer has one clear responsibility, making the system easier to operate, measure and extend.</p></div>
        <ArchitectureDiagram />

        <div className="architecture-content-grid">
          <article className="architecture-card wide"><span><Wrench size={19} /> Agent tools</span><h2>Bounded capabilities, visible outcomes.</h2><div className="tool-list">{tools.map(([name, description], index) => <div key={name}><small>0{index + 1}</small><code>{name}()</code><p>{description}</p></div>)}</div></article>
          <article className="architecture-card"><span><ShieldCheck size={19} /> Guardrails</span><h2>AI cannot directly write anything it wants.</h2><ul><li><CheckCircle2 size={15} /> Zod validates every API payload.</li><li><CheckCircle2 size={15} /> Strict JSON schemas constrain tool arguments.</li><li><CheckCircle2 size={15} /> Lead score is deterministic application code.</li><li><CheckCircle2 size={15} /> Booking requires a valid offered slot.</li><li><CheckCircle2 size={15} /> Sensitive inquiries route to a human.</li></ul></article>
          <article className="architecture-card"><span><Database size={19} /> Persistence</span><h2>One storage interface, two operating modes.</h2><p>With Supabase configured, leads, messages and appointments remain available across sessions and deployments. Without it, a temporary preview mode keeps the product explorable without storing real business data.</p><code className="inline-code">getLeadStore() → Supabase | Memory</code></article>
          <article className="architecture-card"><span><Webhook size={19} /> Automation</span><h2>Ready for the next channel.</h2><p>Optional signed n8n webhooks fire on qualification, appointment creation and human handoff. WhatsApp, email, Slack or another CRM can be added outside the core agent.</p></article>
          <article className="architecture-card"><span><Braces size={19} /> API surface</span><h2>Next.js Route Handlers only.</h2><p>The OpenAI key and Supabase service role remain server-side. The browser receives only the structured response required to render the chat and CRM state.</p></article>
        </div>

        <div className="cost-section"><div className="cost-heading"><span><CircleDollarSign size={20} /></span><div><small>Cost planning</small><h2>Understand the monthly AI cost before traffic grows.</h2></div></div><CostEstimator /></div>

        <div className="roadmap-block"><span className="section-kicker">MVP roadmap</span><h2>Four stages from demo to operational channel.</h2><div className="roadmap-grid"><div><b>01</b><span>Web MVP</span><p>Lead agent, scoring, CRM and internal appointments.</p></div><div><b>02</b><span>Knowledge expansion</span><p>Verified service catalog, FAQs and response evaluations.</p></div><div><b>03</b><span>Channel integration</span><p>WhatsApp Cloud API and n8n automation workflows.</p></div><div><b>04</b><span>Production hardening</span><p>Global rate limits, analytics, monitoring and team roles.</p></div></div></div>

        <div className="architecture-cta"><div><span>Ready to see the logic operate?</span><h2>Run a realistic lead through the workflow.</h2></div><Link href="/agent" className="button button-primary">Open live agent <ArrowRight size={17} /></Link></div>
      </div>
    </section>
  );
}
