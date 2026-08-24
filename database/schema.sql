create extension if not exists "pgcrypto";

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique,
  name text,
  email text,
  phone text,
  company text,
  service_interest text check (
    service_interest is null or service_interest in (
      'corporate-training', 'course-guidance', 'private-consultation',
      'automation-discovery', 'other'
    )
  ),
  team_size integer check (team_size is null or team_size > 0),
  budget text,
  timeline text,
  primary_goal text,
  source text not null default 'website',
  score integer not null default 0 check (score between 0 and 100),
  score_breakdown jsonb not null default '{"contact":0,"fit":0,"urgency":0,"scale":0,"intent":0}'::jsonb,
  temperature text not null default 'cold' check (temperature in ('cold', 'warm', 'hot')),
  status text not null default 'new' check (
    status in ('new', 'qualifying', 'qualified', 'appointment_booked', 'human_handoff', 'closed')
  ),
  recommended_service text,
  next_action text not null default 'Continue qualification',
  summary text,
  handoff_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_messages (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) <= 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  timezone text not null default 'Asia/Karachi',
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  constraint appointment_time_valid check (ends_at > starts_at)
);

create unique index if not exists appointments_confirmed_slot_idx
  on public.appointments(starts_at)
  where status = 'confirmed';
create index if not exists leads_status_score_idx on public.leads(status, score desc);
create index if not exists leads_updated_at_idx on public.leads(updated_at desc);
create index if not exists messages_lead_created_idx
  on public.conversation_messages(lead_id, created_at);

alter table public.leads enable row level security;
alter table public.conversation_messages enable row level security;
alter table public.appointments enable row level security;

-- No public RLS policies are intentionally created. The application accesses
-- these tables only through server-side Route Handlers using the service-role key.
