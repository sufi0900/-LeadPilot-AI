import { createHash } from "node:crypto";
import OpenAI from "openai";
import { buildAgentInstructions } from "@/lib/agent/prompt";
import { AGENT_TOOLS, executeAgentTool, type AgentToolContext } from "@/lib/agent/tools";
import type { LeadStore } from "@/lib/storage";
import type { ChatRequest, ChatResponse } from "@/lib/types";

const MAX_TOOL_ROUNDS = 5;

function safetyIdentifier(sessionId: string) {
  return createHash("sha256").update(sessionId).digest("hex").slice(0, 32);
}

export async function runLiveAgent(
  request: ChatRequest,
  store: LeadStore,
): Promise<ChatResponse> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || "gpt-5.6-luna";
  const context: AgentToolContext = {
    lead: request.lead,
    store,
    lastUserMessage: request.message,
    availableSlots: request.availableSlots,
    appointment: null,
    events: [
      {
        id: crypto.randomUUID(),
        type: "intent",
        label: "Inquiry analyzed",
        createdAt: new Date().toISOString(),
      },
    ],
  };
  const input = request.messages.slice(-16).map((message) => ({
    role: message.role,
    content: message.content,
  })) as OpenAI.Responses.ResponseInput;
  input.push({ role: "user", content: request.message });

  let reply = "I can help with that. Could you tell me a little more about your goal?";

  for (let round = 0; round < MAX_TOOL_ROUNDS; round += 1) {
    const response = await client.responses.create({
      model,
      instructions: buildAgentInstructions(context.lead, context.availableSlots),
      input,
      tools: AGENT_TOOLS,
      tool_choice: "auto",
      parallel_tool_calls: false,
      max_output_tokens: 450,
      store: false,
      safety_identifier: safetyIdentifier(request.sessionId),
      reasoning: { effort: "low" },
      text: { verbosity: "low" },
    });

    input.push(...(response.output as unknown as OpenAI.Responses.ResponseInput));
    const calls = response.output.filter((item) => item.type === "function_call");

    if (!calls.length) {
      reply = response.output_text.trim() || reply;
      break;
    }

    for (const call of calls) {
      if (call.type !== "function_call") continue;
      let output: string;
      try {
        output = await executeAgentTool(call.name, call.arguments, context);
      } catch (error) {
        output = JSON.stringify({
          success: false,
          reason: error instanceof Error ? error.message : "Tool execution failed.",
        });
      }
      input.push({ type: "function_call_output", call_id: call.call_id, output });
    }
  }

  await store.upsertLead(context.lead);
  return {
    reply,
    lead: context.lead,
    availableSlots: context.availableSlots,
    appointment: context.appointment,
    events: context.events,
    mode: "live",
  };
}
