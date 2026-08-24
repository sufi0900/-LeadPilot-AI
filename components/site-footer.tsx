import Link from "next/link";
import { Bot } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="brand footer-brand"><span className="brand-mark"><Bot size={18} /></span> LeadPilot <b>AI</b></div>
          <p>A deployable lead qualification, CRM and appointment-agent MVP.</p>
        </div>
        <div className="footer-links">
          <Link href="/agent">Agent</Link>
          <Link href="/crm">CRM</Link>
          <Link href="/architecture">Architecture</Link>
        </div>
        <p className="footer-note">Built for practical AI workflow demonstrations.</p>
      </div>
    </footer>
  );
}
