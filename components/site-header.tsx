import Link from "next/link";
import { ArrowUpRight, Bot } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="LeadPilot AI home">
          <span className="brand-mark" aria-hidden="true"><Bot size={19} /></span>
          <span>LeadPilot <b>AI</b></span>
        </Link>
        <nav className="nav-links" aria-label="Primary navigation">
          <Link href="/agent">Live agent</Link>
          <Link href="/crm">CRM</Link>
          <Link href="/architecture">Architecture</Link>
        </nav>
        <Link href="/agent" className="button button-small button-primary">
          Open demo <ArrowUpRight size={16} />
        </Link>
      </div>
    </header>
  );
}
