import Link from "next/link";
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  CalendarCheck2,
  Check,
  Database,
  Gauge,
  GitBranch,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import { HeroDemo } from "@/components/hero-demo";

const capabilities = [
  {
    icon: <BrainCircuit size={21} />,
    number: "01",
    title: "Understand intent",
    text: "Classifies the inquiry and asks one useful follow-up question at a time.",
  },
  {
    icon: <Database size={21} />,
    number: "02",
    title: "Build the CRM record",
    text: "Turns conversation facts into structured, reusable lead fields.",
  },
  {
    icon: <Gauge size={21} />,
    number: "03",
    title: "Score with evidence",
    text: "Uses a transparent five-factor rule engine instead of an AI guess.",
  },
  {
    icon: <CalendarCheck2 size={21} />,
    number: "04",
    title: "Book with confirmation",
    text: "Checks real availability and requires explicit approval before creating a meeting.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-eyebrow"><Sparkles size={15} /> Applied AI business workflow</div>
            <h1>Turn every inquiry into a <em>qualified next step.</em></h1>
            <p>LeadPilot understands the request, collects the right facts, scores the opportunity, updates the CRM and books a consultation—without losing human control.</p>
            <div className="hero-actions">
              <Link href="/agent" className="button button-primary">Run the live demo <ArrowRight size={17} /></Link>
              <Link href="/architecture" className="button button-secondary">See the architecture</Link>
            </div>
            <div className="hero-proof">
              <span><Check size={14} /> Next.js + TypeScript</span>
              <span><Check size={14} /> OpenAI tool calling</span>
              <span><Check size={14} /> Supabase-ready CRM</span>
            </div>
          </div>
          <HeroDemo />
        </div>
        <div className="hero-orbit orbit-one" aria-hidden="true" />
        <div className="hero-orbit orbit-two" aria-hidden="true" />
      </section>

      <section className="signal-strip">
        <div className="container signal-grid">
          <div><b>5-factor</b><span>explainable lead score</span></div>
          <div><b>4 bounded</b><span>agent tools</span></div>
          <div><b>1 shared</b><span>CRM source of truth</span></div>
          <div><b>Human-first</b><span>escalation policy</span></div>
        </div>
      </section>

      <section className="section process-section">
        <div className="container">
          <div className="section-heading split-heading">
            <div><span className="section-kicker">A complete business loop</span><h2>More than a chatbot that talks.</h2></div>
            <p>Each conversation produces structured operational value: a record, a score, an action and a clear handoff.</p>
          </div>
          <div className="capability-grid">
            {capabilities.map((capability) => (
              <article className="capability-card" key={capability.number}>
                <div><span>{capability.icon}</span><small>{capability.number}</small></div>
                <h3>{capability.title}</h3><p>{capability.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section workflow-section">
        <div className="container workflow-grid">
          <div className="workflow-copy">
            <span className="section-kicker">Agent architecture</span>
            <h2>AI decides what to do. Code decides what is allowed.</h2>
            <p>The model can choose from a small toolset. Validation, scoring, availability, database writes and confirmation rules remain deterministic application logic.</p>
            <ul className="check-list">
              <li><ShieldCheck size={17} /><span><b>Guarded actions</b> — booking requires an offered slot and explicit visitor confirmation.</span></li>
              <li><GitBranch size={17} /><span><b>Safe routing</b> — sensitive or uncertain requests move to a human.</span></li>
              <li><Workflow size={17} /><span><b>Expandable handoff</b> — optional n8n webhooks connect WhatsApp, email or another CRM.</span></li>
            </ul>
            <Link href="/architecture" className="text-link">Review system design <ArrowRight size={15} /></Link>
          </div>
          <div className="flow-visual" aria-label="LeadPilot workflow">
            <div className="flow-node active"><span><Bot size={19} /></span><div><b>Lead agent</b><small>Intent + dialogue</small></div></div>
            <i>01</i>
            <div className="flow-node"><span><BrainCircuit size={19} /></span><div><b>Tool controller</b><small>Bounded decisions</small></div></div>
            <i>02</i>
            <div className="flow-branches">
              <div><Database size={17} /> CRM</div><div><Gauge size={17} /> Score</div><div><CalendarCheck2 size={17} /> Book</div>
            </div>
            <i>03</i>
            <div className="flow-node final"><span><Workflow size={19} /></span><div><b>Next action</b><small>Human or automation</small></div></div>
          </div>
        </div>
      </section>

      <section className="section audience-section">
        <div className="container audience-card">
          <div><span className="section-kicker light">Tailored demonstration</span><h2>Built for training, consulting, courses and AI automation inquiries.</h2><p>The knowledge layer is intentionally editable, so the same architecture can be white-labeled for another service business without rewriting the agent core.</p></div>
          <Link href="/agent" className="button button-light">Start a test inquiry <ArrowRight size={17} /></Link>
        </div>
      </section>
    </>
  );
}
