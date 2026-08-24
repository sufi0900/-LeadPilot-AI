import Link from "next/link";
import { ArrowRight, CalendarCheck2, Check, Sparkles } from "lucide-react";

export function HeroDemo() {
  return (
    <div className="hero-product-card" aria-label="LeadPilot product preview">
      <div className="product-bar">
        <div className="product-title"><span className="status-dot" /> Lead agent live</div>
        <span className="micro-badge">AI + rules</span>
      </div>
      <div className="preview-grid">
        <div className="preview-chat">
          <div className="chat-line chat-line-user">We need leadership training for a team of 35 next month.</div>
          <div className="chat-line chat-line-agent">
            That sounds like a corporate training inquiry. What outcome matters most: communication, leadership, or team performance?
          </div>
          <div className="typing-row"><span /><span /><span /> Agent is evaluating fit</div>
        </div>
        <div className="preview-record">
          <div className="preview-record-head"><span>Live CRM record</span><b>86</b></div>
          <div className="mini-progress"><span style={{ width: "86%" }} /></div>
          <dl>
            <div><dt>Service</dt><dd>Corporate training</dd></div>
            <div><dt>Team</dt><dd>35 people</dd></div>
            <div><dt>Timeline</dt><dd>Within 30 days</dd></div>
            <div><dt>Status</dt><dd className="qualified"><Check size={13} /> Qualified</dd></div>
          </dl>
        </div>
      </div>
      <div className="preview-action-row">
        <div><CalendarCheck2 size={18} /><span><b>Next action</b> Offer consultation slots</span></div>
        <Link href="/agent">Try the workflow <ArrowRight size={15} /></Link>
      </div>
      <span className="spark spark-one"><Sparkles size={15} /></span>
    </div>
  );
}
