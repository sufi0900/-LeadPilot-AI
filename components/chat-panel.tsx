"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, CornerDownLeft, RotateCcw, Send, UserRound } from "lucide-react";
import type { AppointmentSlot, ChatMessage } from "@/lib/types";

type Props = {
  messages: ChatMessage[];
  slots: AppointmentSlot[];
  pending: boolean;
  error: string | null;
  onSend: (message: string) => Promise<void>;
  onReset: () => void;
};

const prompts = [
  "We need corporate training for 35 employees next month.",
  "I want to automate WhatsApp leads and CRM follow-ups.",
  "Help me choose the right course.",
];

export function ChatPanel({ messages, slots, pending, error, onSend, onReset }: Props) {
  const [value, setValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const message = value.trim();
    if (!message || pending) return;
    setValue("");
    await onSend(message);
  }

  return (
    <section className="chat-shell" aria-label="Lead qualification chat">
      <div className="panel-header">
        <div className="agent-identity">
          <span className="agent-avatar"><Bot size={19} /></span>
          <div><b>LeadPilot Agent</b><span><i /> Online · Pakistan time</span></div>
        </div>
        <button className="icon-button" onClick={onReset} title="Reset conversation" type="button">
          <RotateCcw size={16} /><span className="sr-only">Reset conversation</span>
        </button>
      </div>

      <div className="chat-messages" ref={scrollRef} aria-live="polite">
        {messages.map((message) => (
          <div className={`message-row message-${message.role}`} key={message.id}>
            <span className="message-avatar" aria-hidden="true">
              {message.role === "assistant" ? <Bot size={15} /> : <UserRound size={15} />}
            </span>
            <div className="message-bubble">
              <p>{message.content}</p>
              <time>{new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(message.createdAt))}</time>
            </div>
          </div>
        ))}
        {pending && (
          <div className="message-row message-assistant">
            <span className="message-avatar"><Bot size={15} /></span>
            <div className="message-bubble typing-bubble"><span /><span /><span /></div>
          </div>
        )}
      </div>

      {slots.length > 0 && (
        <div className="slot-strip" aria-label="Available consultation slots">
          <span>Available times</span>
          <div>
            {slots.slice(0, 4).map((slot) => (
              <button
                type="button"
                key={slot.id}
                disabled={pending}
                onClick={() => onSend(`Yes, please book ${slot.label}. Slot ID: ${slot.id}`)}
              >
                {slot.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {messages.length <= 1 && (
        <div className="prompt-chips">
          {prompts.map((prompt) => (
            <button type="button" key={prompt} onClick={() => onSend(prompt)} disabled={pending}>
              {prompt}
            </button>
          ))}
        </div>
      )}

      {error && <div className="inline-error" role="alert">{error}</div>}
      <form className="chat-composer" onSubmit={submit}>
        <label htmlFor="chat-message" className="sr-only">Your message</label>
        <textarea
          id="chat-message"
          rows={1}
          value={value}
          maxLength={1500}
          disabled={pending}
          placeholder="Describe what you need…"
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <button type="submit" className="send-button" disabled={pending || !value.trim()}>
          <Send size={17} /><span className="sr-only">Send message</span>
        </button>
        <div className="composer-hint"><CornerDownLeft size={12} /> Enter to send</div>
      </form>
    </section>
  );
}
