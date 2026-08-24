"use client";

import { useState } from "react";

export function CostEstimator() {
  const [conversations, setConversations] = useState(1000);
  const inputTokens = conversations * 12_000;
  const outputTokens = conversations * 1_800;
  const modelCost = (inputTokens / 1_000_000) * 0.2 + (outputTokens / 1_000_000) * 1.2;

  return (
    <div className="cost-card">
      <div><span className="section-kicker">Operating-cost model</span><h3>Estimate the AI layer</h3><p>Move the slider to estimate the model cost for a monthly conversation volume. Hosting, database, WhatsApp and n8n costs are calculated separately.</p></div>
      <label>Monthly AI conversations <b>{conversations.toLocaleString()}</b><input type="range" min="100" max="10000" step="100" value={conversations} onChange={(event) => setConversations(Number(event.target.value))} /></label>
      <div className="cost-result"><small>Estimated model tokens</small><span>{(inputTokens / 1_000_000).toFixed(1)}M in · {(outputTokens / 1_000_000).toFixed(1)}M out</span><b>${modelCost.toFixed(2)}<em>/month</em></b></div>
      <small className="cost-disclaimer">Always confirm current model pricing and measure real token usage before quoting a client.</small>
    </div>
  );
}
