# Five-Minute Interview Demo Script

## 0:00–0:40 — Frame the problem

> I researched your work around training, consultations and business automation. A common operational gap is that website or WhatsApp inquiries are answered, but not consistently qualified, scored, stored and converted into appointments. I built a Next.js MVP that handles that complete loop.

Open the homepage and point out: **intent → CRM → score → appointment → human/automation handoff**.

## 0:40–2:20 — Run the lead flow

Open `/agent` and send:

> We need leadership and communication training for 35 employees next month.

Continue with realistic answers:

> The goal is to improve team-lead communication across two departments. Our company is Northstar Foods.

> Budget will be approved after a proposal. My name is Sufian Mustafa and my email is your-email@example.com.

> Yes, show me the available consultation times.

Point to the right panel while the conversation progresses:

- CRM facts populate live;
- five score dimensions change;
- status moves from new to qualifying/qualified;
- slot buttons appear only after availability is checked.

Choose a slot. Explain that the appointment action is independently guarded by code and a unique database constraint.

## 2:20–3:20 — Show the CRM

Open `/crm`:

- filter qualified leads;
- open the drawer;
- show the evidence, next action and stage control;
- generate a follow-up draft.

Say:

> The AI creates language and selects tools, but the database, score and booking rules are normal validated application logic. I did that deliberately so the system is explainable and safe.

## 3:20–4:20 — Explain the architecture

Open `/architecture` and explain:

> This is a real tool-calling loop through the OpenAI Responses API. The model can update a lead, check availability, confirm a booking or request human handoff. Each tool has a strict schema. Tool calls execute on the Next.js server, not in the browser.

Show the cost estimator and say model cost is only one part of operating cost; database, channel, automation, monitoring and support must also be estimated.

## 4:20–5:00 — State the honest roadmap

> This is an MVP, not a full WhatsApp deployment. Today it uses a website channel and internal appointment store. The next stage is connecting Meta WhatsApp Cloud API and Google Calendar through n8n, then adding shared rate limiting, analytics, evaluations and team accounts.

That distinction demonstrates product judgment and integrity.

## Strong CV line after deployment

**LeadPilot AI — Next.js Lead & Appointment Agent**  
Built an OpenAI tool-calling agent that classifies service inquiries, extracts structured CRM data, applies deterministic lead scoring, checks appointment availability, enforces confirmation rules, persists records in Supabase and emits optional n8n automation events.
