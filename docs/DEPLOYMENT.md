# Deployment Handoff

## Local integration into an existing boilerplate

1. Copy `app`, `components`, `lib`, `database`, `docs`, `tests`, `next.config.ts` and `vitest.config.ts` into the project root.
2. Merge the provided dependencies into the existing `package.json`.
3. Install:

   ```bash
   pnpm install openai zod @supabase/supabase-js lucide-react
   pnpm install -D vitest
   ```

4. Merge `app/globals.css` carefully if the boilerplate already has a design system.
5. Copy `.env.example` to `.env.local` and add the OpenAI key.
6. Run the verification commands in `README.md`.

## Vercel environment variables

| Variable | Required | Exposure | Purpose |
|---|---|---|---|
| `OPENAI_API_KEY` | Live AI | Server only | Responses API |
| `OPENAI_MODEL` | No | Server only | Model selection |
| `SUPABASE_URL` | Persistent CRM | Server only | Database endpoint |
| `SUPABASE_SERVICE_ROLE_KEY` | Persistent CRM | Server only | Server database access |
| `ADMIN_PASSWORD` | Public deployment | Server only | CRM login |
| `AUTH_SECRET` | Public deployment | Server only | Signed session cookie |
| `N8N_WEBHOOK_URL` | No | Server only | Automation events |
| `N8N_WEBHOOK_SECRET` | No | Server only | Webhook verification |
| `NEXT_PUBLIC_APP_URL` | Yes | Public | Canonical/metadata URL |
| `NEXT_PUBLIC_COMPANY_NAME` | No | Public | White-label name |

Apply server variables to Production and Preview. Do not expose the OpenAI key, service-role key, password or webhook secret to the browser.

## Supabase

1. Create a new project.
2. Run `database/schema.sql` once in SQL Editor.
3. Copy Project URL and service-role key into Vercel.
4. Confirm `/api/health` returns `storage: "supabase"`.
5. Submit one test inquiry and confirm it appears in `/crm`.

RLS is enabled and no public table policy is created. The server-side service role is the only application database path in this MVP.

## Pre-launch checks

- Update to the latest patched Next.js release.
- Set a strong admin password and random auth secret.
- Confirm the production URL in `NEXT_PUBLIC_APP_URL`.
- Complete one qualification flow.
- Verify a duplicate time cannot be booked.
- Test a human-handoff phrase.
- Confirm the OpenAI key never appears in browser source or network payloads.
- Set n8n webhook credentials only after its receiver validates the shared secret.
- Add shared rate limiting before paid traffic or WhatsApp rollout.

## Custom domain

After a successful Vercel deployment, add the domain in the Vercel project settings, apply the DNS records Vercel provides, wait for verification, and update `NEXT_PUBLIC_APP_URL` to the final `https://` origin.
