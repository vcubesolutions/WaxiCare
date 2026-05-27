-- ============================================================
--  WaxiCare – Reminder System Schema
--  Run this in Supabase SQL Editor AFTER schema.sql
-- ============================================================

-- ── Add reminder preferences to babies ────────────────────────
alter table public.babies
  add column if not exists reminder_email    boolean not null default true,
  add column if not exists reminder_whatsapp boolean not null default false,
  add column if not exists reminder_sms      boolean not null default false;


-- ── reminder_log: dedupe + audit trail ────────────────────────
-- One row per (baby, vaccine, reminder_type, channel) so we
-- never send the same reminder twice on the same channel.
create table if not exists public.reminder_log (
  id            uuid primary key default uuid_generate_v4(),
  baby_id       uuid not null references public.babies(id) on delete cascade,
  vaccine_name  text not null,
  due_date      date not null,
  reminder_type text not null check (reminder_type in ('upcoming', 'due_today', 'overdue')),
  channel       text not null check (channel in ('email', 'whatsapp', 'sms')),
  recipient     text not null,
  status        text not null check (status in ('sent', 'failed')),
  provider_id   text,                 -- Resend / Twilio message id
  error_message text,
  sent_at       timestamptz not null default now()
);

create index if not exists reminder_log_baby_idx    on public.reminder_log(baby_id);
create index if not exists reminder_log_sent_at_idx on public.reminder_log(sent_at desc);

-- Partial unique index: a successful send is unique per
-- (baby, vaccine, reminder_type, channel), but failed attempts
-- can pile up so the next cron run can retry.
create unique index if not exists reminder_log_sent_unique_idx
  on public.reminder_log (baby_id, vaccine_name, reminder_type, channel)
  where status = 'sent';

alter table public.reminder_log enable row level security;

-- Users can read their own reminder history (for an audit screen later)
create policy "Users can view own reminder logs"
  on public.reminder_log for select
  using (
    baby_id in (
      select id from public.babies where user_id = auth.uid()
    )
  );

-- Only the service role inserts (the Edge Function) — no client INSERT policy
-- by design. The service role bypasses RLS entirely.


-- ── Helper view: vaccines that need a reminder today ──────────
-- Combines babies + VAX_SCHEDULE inline to produce one row per
-- (baby, vaccine, reminder_type) that hasn't been sent yet.
-- The Edge Function reads from this and sends.
create or replace view public.pending_reminders as
with vax_schedule(name, weeks) as (
  values
    ('BCG', 0), ('OPV (Birth dose)', 0), ('Hepatitis B (Birth)', 0),
    ('DPT (1st dose)', 6), ('OPV (1st dose)', 6), ('IPV (1st dose)', 6),
    ('Hib (1st dose)', 6), ('Hepatitis B (2nd dose)', 6),
    ('Rotavirus (1st dose)', 6), ('PCV (1st dose)', 6),
    ('DPT (2nd dose)', 10), ('OPV (2nd dose)', 10), ('IPV (2nd dose)', 10),
    ('Hib (2nd dose)', 10), ('Rotavirus (2nd dose)', 10),
    ('DPT (3rd dose)', 14), ('OPV (3rd dose)', 14), ('Hib (3rd dose)', 14),
    ('Hepatitis B (3rd dose)', 14), ('PCV (2nd dose)', 14),
    ('Influenza (1st dose)', 24), ('Influenza (2nd dose)', 28),
    ('MMR (1st dose)', 52), ('Varicella (1st dose)', 52),
    ('Hepatitis A (1st dose)', 52)
),
due_vaccines as (
  select
    b.id            as baby_id,
    b.user_id,
    b.parent_name,
    b.baby_name,
    b.email,
    b.whatsapp,
    b.mobile,
    b.reminder_email,
    b.reminder_whatsapp,
    b.reminder_sms,
    v.name          as vaccine_name,
    (b.dob + (v.weeks * 7) * interval '1 day')::date as due_date
  from public.babies b
  cross join vax_schedule v
),
classified as (
  select
    dv.*,
    case
      when due_date - (now() at time zone 'Asia/Kolkata')::date = 7  then 'upcoming'
      when due_date - (now() at time zone 'Asia/Kolkata')::date = 0  then 'due_today'
      when (now() at time zone 'Asia/Kolkata')::date - due_date = 3  then 'overdue'
      else null
    end as reminder_type
  from due_vaccines dv
)
select
  baby_id,
  user_id,
  parent_name,
  baby_name,
  email,
  whatsapp,
  mobile,
  reminder_email,
  reminder_whatsapp,
  reminder_sms,
  vaccine_name,
  due_date,
  reminder_type
from classified
where reminder_type is not null
  -- skip vaccines already marked completed
  and not exists (
    select 1 from public.vaccine_records r
    where r.baby_id = classified.baby_id
      and r.vaccine_name = classified.vaccine_name
      and r.status = 'completed'
  );


-- ============================================================
--  Done.  Next: deploy the send-vaccine-reminders edge function
--  and schedule it via pg_cron (see supabase/cron.sql)
-- ============================================================
