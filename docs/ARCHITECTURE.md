# LeadPilot AI — Technical Architecture

## Product goal

Convert an unstructured website inquiry into a structured, scored CRM record and, when the visitor explicitly agrees, a confirmed consultation appointment.

```mermaid
flowchart TD
    A[Visitor message] --> B[Next.js chat route]
    B --> C[OpenAI agent controller]
    C --> D{Tool decision}
    D --> E[Update lead]
    D --> F[Check slots]
    D --> G[Confirm booking]
    D --> H[Human handoff]
    E --> I[(CRM store)]
    F --> I
    G --> I
    H --> I
    I --> J[n8n webhook]
```

## Runtime layers

| Layer | Responsibility | Main files |
|---|---|---|
| Experience | Homepage, agent chat, live CRM panel and dashboard | `app/**`, `components/**` |
| API boundary | Payload validation, rate limits, auth and errors | `app/api/**` |
| Agent controller | Prompt, tool definitions, execution loop and stopping bound | `lib/agent/**` |
| Deterministic logic | Lead score, availability and booking confirmation | `lib/scoring.ts`, `lib/slots.ts` |
| Persistence | Common interface with Supabase and memory adapters | `lib/storage/**` |
| Automation | Optional signed webhook events | `lib/n8n.ts` |

## Tool loop

1. The Route Handler validates the visitor request with Zod.
2. The Responses API receives recent conversation history, the current CRM state and four strict function tools.
3. The model either replies or requests a function.
4. Application code validates the function arguments and executes only the named capability.
5. The function result is returned to the model using the original `call_id`.
6. The loop stops on a final reply or after five tool rounds.

Five rounds are a hard protection against unbounded execution.

## Why the score is outside the model

The model extracts facts; it does not decide the commercial score. `calculateLeadScore()` applies a visible 100-point rubric:

| Dimension | Maximum | Evidence |
|---|---:|---|
| Contact completeness | 20 | Name, email, phone and company |
| Service fit | 20 | Service category and primary goal |
| Urgency | 20 | Visitor-stated timeline |
| Scale | 20 | Team size, adjusted for individual services |
| Intent | 20 | Budget readiness and appointment action |

This makes the score testable, explainable and adjustable without prompt changes.

## Appointment integrity

A booking succeeds only when all conditions pass:

- the model calls `confirm_appointment`;
- the latest visitor message contains explicit booking language;
- the slot ID exists in the currently offered list;
- name and valid email are present; and
- the database uniqueness constraint confirms the slot is still free.

## Persistence behavior

`getLeadStore()` selects:

- `SupabaseLeadStore` when both Supabase server variables exist; or
- `MemoryLeadStore` for an immediately usable interview demonstration.

The browser also keeps only the local conversation draft so a page refresh does not erase the visible demo. The CRM database remains the authority when Supabase is configured.

## Production extensions

1. WhatsApp Cloud API inbound and outbound messages through n8n.
2. Google Calendar or Calendly availability as the scheduling source of truth.
3. Shared Redis rate limits and idempotency keys.
4. Role-based authentication for sales staff.
5. Observability for tool errors, latency, cost and qualification conversion.
6. A versioned evaluation set covering service routing, extraction accuracy, refusal and booking safety.
