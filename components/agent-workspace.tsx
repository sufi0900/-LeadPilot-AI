"use client";

import { useEffect, useState } from "react";
import { Database, ShieldCheck, Workflow } from "lucide-react";
import { ChatPanel } from "@/components/chat-panel";
import { LeadLivePanel } from "@/components/lead-live-panel";
import type {
  AgentEvent,
  AppointmentRecord,
  AppointmentSlot,
  ChatMessage,
  ChatResponse,
  LeadRecord,
} from "@/lib/types";
import { createBlankLead } from "@/lib/utils";

const STORAGE_KEY = "leadpilot-demo-session-v1";

type SavedSession = {
  lead: LeadRecord;
  messages: ChatMessage[];
  slots: AppointmentSlot[];
  events: AgentEvent[];
  appointment: AppointmentRecord | null;
};

function newSession(): SavedSession {
  const id = crypto.randomUUID();
  return {
    lead: createBlankLead(id),
    messages: [
      {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          "Welcome. Tell me what you’re exploring, and I’ll identify the right service, qualify the inquiry, and help with a consultation if it makes sense.",
        createdAt: new Date().toISOString(),
      },
    ],
    slots: [],
    events: [],
    appointment: null,
  };
}

export function AgentWorkspace() {
  const [session, setSession] = useState<SavedSession>(() => newSession());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"live" | "demo" | "checking">("checking");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as SavedSession;
        queueMicrotask(() => setSession(parsed));
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
    fetch("/api/health")
      .then((response) => response.json())
      .then((data: { ai: string }) => setMode(data.ai === "configured" ? "live" : "demo"))
      .catch(() => setMode("demo"));
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }, [session]);

  async function sendMessage(content: string) {
    if (pending) return;
    setPending(true);
    setError(null);
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      createdAt: new Date().toISOString(),
    };
    setSession((current) => ({ ...current, messages: [...current.messages, userMessage] }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sessionId: session.lead.sessionId,
          message: content,
          messages: session.messages,
          lead: session.lead,
          availableSlots: session.slots,
        }),
      });
      const data = (await response.json()) as ChatResponse & { error?: string };
      if (!response.ok) throw new Error(data.error || "The agent is temporarily unavailable.");
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.reply,
        createdAt: new Date().toISOString(),
      };
      setMode(data.mode);
      setSession((current) => ({
        lead: data.lead,
        messages: [...current.messages, assistantMessage],
        slots: data.availableSlots,
        appointment: data.appointment ?? current.appointment,
        events: [...current.events, ...data.events].slice(-24),
      }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  function reset() {
    const fresh = newSession();
    setSession(fresh);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setError(null);
  }

  return (
    <div className="agent-workspace-wrap">
      <div className="workspace-meta">
        <div>
          <span className="section-kicker">Interactive product demo</span>
          <h1>Lead qualification, CRM and booking—one conversation.</h1>
          <p>Try a realistic inquiry. The right panel shows every structured action as it happens.</p>
        </div>
        <div className="mode-card">
          <span className={`status-dot ${mode === "live" ? "status-live" : "status-demo"}`} />
          <div><b>{mode === "live" ? "OpenAI live mode" : mode === "checking" ? "Checking configuration" : "Deterministic demo mode"}</b><small>{mode === "live" ? "Tool-calling agent enabled" : "Works without external credentials"}</small></div>
        </div>
      </div>
      <div className="trust-row">
        <span><Workflow size={15} /> Bounded tools</span>
        <span><ShieldCheck size={15} /> Confirmation before booking</span>
        <span><Database size={15} /> CRM-ready records</span>
      </div>
      <div className="agent-workspace">
        <ChatPanel
          messages={session.messages}
          slots={session.slots}
          pending={pending}
          error={error}
          onSend={sendMessage}
          onReset={reset}
        />
        <LeadLivePanel
          lead={session.lead}
          events={session.events}
          appointment={session.appointment}
        />
      </div>
    </div>
  );
}
