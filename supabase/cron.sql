-- ============================================================
--  WaxiCare – Daily reminder cron
--  Run in Supabase SQL Editor AFTER reminders.sql AND
--  after deploying the send-vaccine-reminders Edge Function.
-- ============================================================
--
--  Before running, fill in the placeholders below. Find them at:
--    • PROJECT_REF  → Project Settings → General → Reference ID
--    • SERVICE_ROLE_KEY → Project Settings → API → service_role
--    • CRON_SECRET → any random string; must match the env var
--                    set on the Edge Function
-- ============================================================

-- Enable extensions (one-time, idempotent)
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Drop any previous schedule so re-running is safe
select cron.unschedule('waxicare-daily-reminders')
  where exists (
    select 1 from cron.job where jobname = 'waxicare-daily-reminders'
  );

-- Schedule: every day at 09:00 IST (03:30 UTC).
-- pg_cron uses UTC, so adjust if you serve a different region.
select cron.schedule(
  'waxicare-daily-reminders',
  '30 3 * * *',
  $$
  select net.http_post(
    url     := 'https://PROJECT_REF.functions.supabase.co/send-vaccine-reminders',
    headers := jsonb_build_object(
                 'Content-Type',    'application/json',
                 'Authorization',   'Bearer SERVICE_ROLE_KEY',
                 'x-cron-secret',   'CRON_SECRET'
               ),
    body    := '{}'::jsonb
  );
  $$
);

-- ── Verify ────────────────────────────────────────────────────
-- List all scheduled jobs:
--   select * from cron.job;
-- View recent runs:
--   select * from cron.job_run_details order by start_time desc limit 10;
