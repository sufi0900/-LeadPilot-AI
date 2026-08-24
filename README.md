# LeadPilot AI

LeadPilot AI is a deployable Next.js MVP that combines:

- conversational lead qualification;
- a genuine OpenAI tool-calling loop;
- deterministic, explainable lead scoring;
- a persistent mini-CRM through Supabase;
- guarded appointment availability and booking;
- AI-generated sales follow-ups;
- optional n8n automation webhooks; and
- human handoff for sensitive or uncertain inquiries.

The default knowledge layer is tailored to training, consulting, course guidance and AI-automation discovery. Edit `lib/company.ts` to white-label it.

## 1. Install

If you use this complete project:

```bash
pnpm install
```

If you copy the source files into your existing Next.js boilerplate:

```bash
pnpm install openai zod @supabase/supabase-js lucide-react
pnpm install -D vitest
```

This project targets the App Router and works with the current Next.js 16 structure. It does not require Python.

## 2. Environment

Copy `.env.example` to `.env.local` and set:

```env
OPENAI_API_KEY=your_server_side_key
OPENAI_MODEL=gpt-5.6-luna
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_COMPANY_NAME=Mind Power Artists
```

The app is immediately usable without an OpenAI key through its deterministic demo agent. With the key configured, it switches to the live Responses API tool-calling agent.

## 3. Persistent CRM (recommended)

Create a Supabase project, open its SQL editor and run `database/schema.sql`. Then add:

```env
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

The service-role key must remain server-side. Never prefix it with `NEXT_PUBLIC_`.

Without these values, the app uses seeded in-memory records so you can demonstrate the complete UI. In-memory data is not durable on Vercel.

## 4. Protect the CRM

For a public deployment, configure:

```env
ADMIN_PASSWORD=use-a-strong-password
AUTH_SECRET=generate-a-long-random-secret
```

If `ADMIN_PASSWORD` is blank, `/crm` is intentionally open for demo use.

Generate a secret with:

```bash
openssl rand -base64 32
```

## 5. Optional n8n automation

```env
N8N_WEBHOOK_URL=https://your-n8n.example/webhook/leadpilot
N8N_WEBHOOK_SECRET=shared-secret
```

LeadPilot sends signed JSON events when a lead becomes qualified, an appointment is created or a human handoff is requested. See `docs/N8N-WEBHOOK-CONTRACT.md`.

## 6. Run and verify

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
pnpm dev
```

Open:

- `/` — concise product homepage
- `/agent` — interactive lead and appointment agent
- `/crm` — mini-CRM and follow-up generator
- `/architecture` — architecture, safeguards, cost model and roadmap
- `/api/health` — configuration health (no secrets exposed)

## 7. Deploy to Vercel

Push the project to GitHub, import it in Vercel, add the same environment variables, deploy, then add your custom domain in **Project Settings → Domains**. Run `database/schema.sql` before sending real leads.

Before production deployment, update to the latest patched Next.js release and rebuild:

```bash
pnpm update next@latest eslint-config-next@latest
pnpm build
```

This matters because Next.js announced another scheduled security release for August 26, 2026, after the version current when this MVP was prepared. See the [official Next.js release blog](https://nextjs.org/blog).

## How the agent is genuinely agentic

The browser does not ask the model to return an unvalidated JSON blob. The server gives the model four strict tools:

1. `update_lead`
2. `check_availability`
3. `confirm_appointment`
4. `request_human_handoff`

The model decides which tool is needed. Application code validates and executes it, then returns the tool result to the model for the final reply. This follows the official OpenAI function-calling loop: request → model tool call → application execution → tool output → final response. See the [OpenAI function-calling guide](https://developers.openai.com/api/docs/guides/function-calling) and [Structured Outputs guide](https://developers.openai.com/api/docs/guides/structured-outputs).

The default `gpt-5.6-luna` model is configurable. It was selected for a cost-sensitive, high-volume workflow; confirm access and current pricing in the [official model guidance](https://developers.openai.com/api/docs/guides/latest-model) before quoting clients.

## Important MVP boundaries

- The built-in scheduler stores internal appointments; Google Calendar/Calendly sync belongs in the n8n layer.
- The in-process rate limiter is useful for an MVP, but a multi-instance production deployment should use a shared limiter such as Upstash Redis.
- CRM authentication is single-admin by design. Add user accounts and roles before a multi-user rollout.
- Service knowledge is code-based. A larger catalog should use a managed knowledge source and retrieval evaluations.
- The assistant handles service information and routing only. It does not provide medical, crisis, legal or financial advice.

See `docs/DEPLOYMENT.md`, `docs/ARCHITECTURE.md` and `docs/INTERVIEW-DEMO-SCRIPT.md` for the full handoff.
