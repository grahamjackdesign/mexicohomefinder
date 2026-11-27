"use server";

import { headers } from "next/headers";
import crypto from "node:crypto";
import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { waitlistSchema, type WaitlistInput } from "@/lib/waitlist-schema";
import { ConfirmationEmail } from "@/emails/confirmation-email";

type ActionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

function hashIp(ip: string | null): string | null {
  if (!ip) return null;
  return crypto.createHash("sha256").update(ip).digest("hex");
}

export async function submitWaitlist(
  raw: WaitlistInput
): Promise<ActionResult> {
  // 1. Validate input
  const parsed = waitlistSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.issues.forEach((issue) => {
      const path = issue.path.join(".");
      if (!fieldErrors[path]) fieldErrors[path] = issue.message;
    });
    return {
      ok: false,
      error: "Please check the form and try again.",
      fieldErrors,
    };
  }

  const data = parsed.data;

  // 2. Gather request metadata
  const hdrs = await headers();
  const forwardedFor = hdrs.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() ?? null;
  const userAgent = hdrs.get("user-agent");

  // 3. Insert — unique index on lower(email) handles duplicates gracefully
  const supabase = supabaseAdmin();

  const { error: insertError } = await supabase
    .from("stays_waitlist")
    .insert({
      email: data.email.toLowerCase().trim(),
      timing: data.timing,
      stay_length: data.stay_length,
      budget_mxn: data.budget_mxn,
      neighborhoods: data.neighborhoods ?? [],
      notes: data.notes?.trim() || null,
      source: data.source?.trim() || null,
      referrer: data.referrer?.trim() || null,
      user_agent: userAgent,
      ip_hash: hashIp(ip),
    });

  if (insertError) {
    // Duplicate email: treat as success to avoid leaking which emails are registered
    if (insertError.code === "23505") {
      return { ok: true };
    }
    console.error("[stays_waitlist] insert error", insertError);
    return {
      ok: false,
      error: "Something went wrong on our end. Please try again in a moment.",
    };
  }

  // 4. Send emails (non-blocking from user's perspective — we still return ok
  //    even if email fails, because the signup is what matters)
  try {
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const resend = new Resend(resendKey);
      const fromAddress =
        process.env.RESEND_FROM_EMAIL ||
        "Mexico Home Finder <jack@mexicohomefinder.com>";

      // 4a. Confirmation to the user
      await resend.emails.send({
        from: fromAddress,
        to: data.email,
        subject: "You're on the list",
        react: ConfirmationEmail({ email: data.email }),
      });

      // 4b. Notification to Graham
      const notifyTo = process.env.WAITLIST_NOTIFY_EMAIL;
      if (notifyTo) {
        await resend.emails.send({
          from: fromAddress,
          to: notifyTo,
          replyTo: data.email,
          subject: `New /stays signup: ${data.email}`,
          text: [
            `New waitlist signup for Mexico Home Finder /stays`,
            ``,
            `Email:         ${data.email}`,
            `Timing:        ${data.timing}`,
            `Stay length:   ${data.stay_length}`,
            `Budget (MXN):  ${data.budget_mxn}`,
            `Neighborhoods: ${
              (data.neighborhoods ?? []).join(", ") || "—"
            }`,
            `Notes:         ${data.notes?.trim() || "—"}`,
            ``,
            `Source:        ${data.source || "—"}`,
            `Referrer:      ${data.referrer || "—"}`,
            ``,
            `Reply to this email to respond directly to the signup.`,
          ].join("\n"),
        });
      }

      await supabase
        .from("stays_waitlist")
        .update({ confirmation_email_sent_at: new Date().toISOString() })
        .eq("email", data.email.toLowerCase().trim());
    }
  } catch (emailError) {
    console.error("[stays_waitlist] email error", emailError);
    // Intentionally don't fail the request
  }

  return { ok: true };
}
