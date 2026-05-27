// ============================================================
//  send-vaccine-reminders
//  ----------------------------------------------------------------
//  Daily Edge Function that emails parents about upcoming, due,
//  and overdue vaccines for their babies.
//
//  Channels are pluggable: today email-only via Resend, tomorrow
//  WhatsApp/SMS without changing the orchestration code.
//
//  Triggered by pg_cron at 09:00 IST (see supabase/cron.sql).
// ============================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";

// ── ENV ────────────────────────────────────────────────────────
const SUPABASE_URL          = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY      = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY        = Deno.env.get("RESEND_API_KEY")!;
const EMAIL_FROM            = Deno.env.get("EMAIL_FROM") ?? "WaxiCare <reminders@waxicare.app>";
const APP_URL               = Deno.env.get("APP_URL")    ?? "https://waxicare.app";

// Service-role client bypasses RLS — required to read across users
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

// ── Types ──────────────────────────────────────────────────────
type ReminderType = "upcoming" | "due_today" | "overdue";
type Channel      = "email" | "whatsapp" | "sms";

interface PendingReminder {
  baby_id: string;
  user_id: string;
  parent_name: string;
  baby_name: string;
  email: string | null;
  whatsapp: string | null;
  mobile: string;
  reminder_email: boolean;
  reminder_whatsapp: boolean;
  reminder_sms: boolean;
  vaccine_name: string;
  due_date: string;        // YYYY-MM-DD
  reminder_type: ReminderType;
}

interface SendResult {
  ok: boolean;
  providerId?: string;
  error?: string;
}

// ── Email copy ─────────────────────────────────────────────────
function emailSubject(r: PendingReminder): string {
  switch (r.reminder_type) {
    case "upcoming":  return `Reminder: ${r.baby_name}'s ${r.vaccine_name} is due in 7 days`;
    case "due_today": return `Today: ${r.baby_name}'s ${r.vaccine_name} is due`;
    case "overdue":   return `Overdue: ${r.baby_name}'s ${r.vaccine_name} (was due ${r.due_date})`;
  }
}

function emailBody(r: PendingReminder): string {
  const headline =
    r.reminder_type === "upcoming"  ? `${r.baby_name}'s ${r.vaccine_name} is due on ${r.due_date}.` :
    r.reminder_type === "due_today" ? `${r.baby_name}'s ${r.vaccine_name} is due today.` :
                                      `${r.baby_name}'s ${r.vaccine_name} was due on ${r.due_date} and is now overdue.`;

  const cta =
    r.reminder_type === "overdue"
      ? "Please book an appointment with your pediatrician as soon as possible."
      : "Please plan a clinic visit, and mark it complete in WaxiCare once done.";

  return `
<!DOCTYPE html>
<html>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f8fafc; padding: 24px; color: #0f172a;">
    <div style="max-width: 560px; margin: 0 auto; background: #fff; border-radius: 12px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.06);">
      <h1 style="font-size: 22px; margin: 0 0 8px;">💉 WaxiCare reminder</h1>
      <p style="font-size: 14px; color: #64748b; margin: 0 0 24px;">Hi ${escapeHtml(r.parent_name)},</p>

      <p style="font-size: 16px; line-height: 1.5; margin: 0 0 16px;">
        ${escapeHtml(headline)}
      </p>
      <p style="font-size: 14px; line-height: 1.5; color: #334155; margin: 0 0 24px;">
        ${escapeHtml(cta)}
      </p>

      <a href="${APP_URL}/dashboard"
         style="display: inline-block; background: #2563eb; color: #fff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-size: 14px; font-weight: 500;">
        Open WaxiCare
      </a>

      <p style="font-size: 12px; color: #94a3b8; margin-top: 32px; line-height: 1.5;">
        You're receiving this because ${escapeHtml(r.baby_name)} is registered with WaxiCare.
        To stop these reminders, open the baby's profile and turn off email reminders.
      </p>
    </div>
  </body>
</html>`.trim();
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ── Channel adapters ───────────────────────────────────────────
async function sendEmail(to: string, subject: string, html: string): Promise<SendResult> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type":  "application/json",
    },
    body: JSON.stringify({ from: EMAIL_FROM, to, subject, html }),
  });

  if (!res.ok) {
    const body = await res.text();
    return { ok: false, error: `Resend ${res.status}: ${body}` };
  }
  const data = await res.json();
  return { ok: true, providerId: data.id };
}

// Stubs for future channels — same return type, easy to wire up
async function sendWhatsApp(_to: string, _body: string): Promise<SendResult> {
  return { ok: false, error: "WhatsApp channel not implemented yet" };
}
async function sendSms(_to: string, _body: string): Promise<SendResult> {
  return { ok: false, error: "SMS channel not implemented yet" };
}

// ── Per-reminder dispatch ──────────────────────────────────────
async function dispatch(r: PendingReminder, channel: Channel): Promise<SendResult> {
  if (channel === "email") {
    if (!r.email) return { ok: false, error: "No email on file" };
    return sendEmail(r.email, emailSubject(r), emailBody(r));
  }
  if (channel === "whatsapp") {
    if (!r.whatsapp) return { ok: false, error: "No WhatsApp number on file" };
    return sendWhatsApp(r.whatsapp, emailSubject(r));
  }
  if (channel === "sms") {
    if (!r.mobile) return { ok: false, error: "No mobile on file" };
    return sendSms(r.mobile, emailSubject(r));
  }
  return { ok: false, error: `Unknown channel: ${channel}` };
}

function channelsFor(r: PendingReminder): Channel[] {
  const out: Channel[] = [];
  if (r.reminder_email)    out.push("email");
  if (r.reminder_whatsapp) out.push("whatsapp");
  if (r.reminder_sms)      out.push("sms");
  return out;
}

function recipientFor(r: PendingReminder, channel: Channel): string {
  if (channel === "email")    return r.email ?? "";
  if (channel === "whatsapp") return r.whatsapp ?? "";
  return r.mobile;
}

// ── Already-sent check (dedupe across cron runs) ───────────────
async function alreadySent(r: PendingReminder, channel: Channel): Promise<boolean> {
  const { count } = await supabase
    .from("reminder_log")
    .select("id", { count: "exact", head: true })
    .eq("baby_id",       r.baby_id)
    .eq("vaccine_name",  r.vaccine_name)
    .eq("reminder_type", r.reminder_type)
    .eq("channel",       channel)
    .eq("status",        "sent");
  return (count ?? 0) > 0;
}

async function logSend(
  r: PendingReminder,
  channel: Channel,
  recipient: string,
  result: SendResult,
) {
  await supabase.from("reminder_log").insert({
    baby_id:       r.baby_id,
    vaccine_name:  r.vaccine_name,
    due_date:      r.due_date,
    reminder_type: r.reminder_type,
    channel,
    recipient,
    status:        result.ok ? "sent" : "failed",
    provider_id:   result.providerId,
    error_message: result.error,
  });
}

// ── Main handler ───────────────────────────────────────────────
Deno.serve(async (req) => {
  // Optional shared-secret check so random callers can't fire this
  const expected = Deno.env.get("CRON_SECRET");
  if (expected) {
    const got = req.headers.get("x-cron-secret");
    if (got !== expected) return new Response("unauthorized", { status: 401 });
  }

  const { data: pending, error } = await supabase
    .from("pending_reminders")
    .select("*")
    .returns<PendingReminder[]>();

  if (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }

  const summary = { total: 0, sent: 0, skipped: 0, failed: 0, errors: [] as string[] };

  for (const r of pending ?? []) {
    for (const channel of channelsFor(r)) {
      summary.total++;

      if (await alreadySent(r, channel)) {
        summary.skipped++;
        continue;
      }

      const recipient = recipientFor(r, channel);
      if (!recipient) {
        summary.skipped++;
        continue;
      }

      const result = await dispatch(r, channel);
      await logSend(r, channel, recipient, result);

      if (result.ok) summary.sent++;
      else {
        summary.failed++;
        summary.errors.push(`${r.baby_name} / ${r.vaccine_name} / ${channel}: ${result.error}`);
      }
    }
  }

  return Response.json({ ok: true, summary });
});
