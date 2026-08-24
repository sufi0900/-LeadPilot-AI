import type { Metadata } from "next";
import { AgentWorkspace } from "@/components/agent-workspace";

export const metadata: Metadata = {
  title: "Live Agent Demo",
  description: "Test LeadPilot's lead qualification, scoring, CRM and appointment workflow.",
};

export default function AgentPage() {
  return <section className="workspace-section"><div className="container"><AgentWorkspace /></div></section>;
}
