import { NextRequest, NextResponse } from "next/server";
import { callerKey, rateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/household";
import { buddyInviteExpiry, buddyStatus, firstName, mePaused, mintBuddyToken, otherOf, pairFor, writeSnapshot } from "@/lib/buddy";
import { STEP_LABELS, buddyInviteUrl, isStepKind } from "@/lib/buddy-shared";

/**
 * Freedom buddy. One dispatcher, bearer auth like the household routes.
 *
 *   GET  status    your buddy, their percent, weeks closer, steps and cheers
 *   POST invite    a single-use link, good for 14 days
 *   POST preview   {token} who the invite is from (signed-in, before accepting)
 *   POST accept    {token} become buddies
 *   POST sync      {pct, monthsToFreedom, step?} write YOUR snapshot / step name
 *   POST cheer     {eventId} cheer a step, once
 *   POST pause     {paused} stop sharing (and seeing) for now
 *   POST remove    end the pair
 *
 * The caller is always the signed-in user. A buddy only ever reads the three
 * buddy tables, never a money row; amounts are never accepted from the client.
 */
type Ctx = { params: Promise<{ action: string }> };
const err = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET(req: NextRequest, { params }: Ctx): Promise<NextResponse> {
  const { action } = await params;
  if (action !== "status") return err("Not found", 404);
  const limited = rateLimit(callerKey(req, "buddy-status"), 60);
  if (limited) return limited;
  const auth = await requireUser(req);
  if ("error" in auth) return err(auth.error, auth.status);
  try {
    return NextResponse.json(await buddyStatus(auth.admin, auth.user.id), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[buddy/status]", e);
    return err("Could not load your buddy", 500);
  }
}

export async function POST(req: NextRequest, { params }: Ctx): Promise<NextResponse> {
  const { action } = await params;
  const limited = rateLimit(callerKey(req, `buddy-${action}`), action === "sync" ? 30 : 12);
  if (limited) return limited;
  const auth = await requireUser(req);
  if ("error" in auth) return err(auth.error, auth.status);
  const { admin, user } = auth;
  let body: Record<string, unknown> = {};
  try { body = ((await req.json().catch(() => ({}))) ?? {}) as Record<string, unknown>; } catch { body = {}; }

  try {
    switch (action) {
      case "invite": {
        if (await pairFor(admin, user.id)) return err("You already have a freedom buddy. Remove them first to invite someone else.", 409);
        // One live link at a time: a new one replaces any unused older one.
        await admin.from("buddy_invites").delete().eq("inviter_id", user.id).is("used_at", null);
        const token = mintBuddyToken();
        const expires_at = buddyInviteExpiry();
        const { error } = await admin.from("buddy_invites").insert({ token, inviter_id: user.id, expires_at });
        if (error) throw error;
        return NextResponse.json({ url: buddyInviteUrl(token), expiresAt: expires_at });
      }

      case "preview": {
        const token = String(body.token ?? "").trim();
        const { data: inv } = await admin.from("buddy_invites").select("inviter_id, expires_at, used_at").eq("token", token).maybeSingle();
        if (!inv) return err("This invite link isn't valid.", 404);
        if (inv.used_at) return err("This invite has already been used.", 409);
        if (new Date(inv.expires_at as string).getTime() < Date.now()) return err("This invite has expired. Ask for a new one.", 410);
        if (inv.inviter_id === user.id) return err("That's your own invite link. Send it to a friend.", 400);
        return NextResponse.json({ from: await firstName(admin, inv.inviter_id as string) });
      }

      case "accept": {
        const token = String(body.token ?? "").trim();
        if (!token) return err("Missing invite code", 400);
        const { data: inv } = await admin.from("buddy_invites").select("id, inviter_id, expires_at, used_at").eq("token", token).maybeSingle();
        if (!inv) return err("This invite link isn't valid.", 404);
        if (inv.used_at) return err("This invite has already been used.", 409);
        if (new Date(inv.expires_at as string).getTime() < Date.now()) return err("This invite has expired. Ask for a new one.", 410);
        if (inv.inviter_id === user.id) return err("That's your own invite link. Send it to a friend.", 400);
        if (await pairFor(admin, user.id)) return err("You already have a freedom buddy.", 409);
        if (await pairFor(admin, inv.inviter_id as string)) return err("They already have a freedom buddy.", 409);
        // Claim first so the link is single-use even if two people open it at once.
        const { data: claimed } = await admin.from("buddy_invites")
          .update({ used_at: new Date().toISOString(), used_by: user.id }).eq("id", inv.id).is("used_at", null).select("id");
        if (!claimed?.length) return err("This invite has already been used.", 409);
        const { error } = await admin.from("buddies").insert({ user_a: inv.inviter_id, user_b: user.id });
        if (error) {
          await admin.from("buddy_invites").update({ used_at: null, used_by: null }).eq("id", inv.id);
          return err(error.code === "23505" ? "One of you already has a freedom buddy." : "Could not connect you", error.code === "23505" ? 409 : 500);
        }
        return NextResponse.json({ ok: true, name: await firstName(admin, inv.inviter_id as string) });
      }

      case "sync": {
        const pair = await pairFor(admin, user.id);
        if (!pair) return NextResponse.json({ ok: true, skipped: true });
        const raw = Number(body.pct);
        if (body.pct != null) {
          if (!Number.isFinite(raw)) return err("Invalid request", 400);
          const m = body.monthsToFreedom;
          const months = m == null ? null : Number(m);
          if (months != null && !Number.isFinite(months)) return err("Invalid request", 400);
          await writeSnapshot(admin, user.id, Math.min(100, Math.max(0, Math.round(raw))), months == null ? null : Math.max(0, months));
        }
        const step = body.step as { kind?: unknown } | undefined;
        if (step) {
          if (!isStepKind(step.kind)) return err("Invalid request", 400);
          // The name comes from our fixed list; a duplicate for the day is simply ignored.
          await admin.from("buddy_events").insert({ user_id: user.id, kind: "step_done", label: STEP_LABELS[step.kind] });
        }
        return NextResponse.json({ ok: true });
      }

      case "cheer": {
        const eventId = String(body.eventId ?? "");
        const pair = await pairFor(admin, user.id);
        if (!pair || pair.a_paused || pair.b_paused) return err("Sharing is paused.", 409);
        const { data: ev } = await admin.from("buddy_events").select("id, user_id, kind, label, created_at").eq("id", eventId).maybeSingle();
        if (!ev || ev.kind !== "step_done" || ev.user_id !== otherOf(pair, user.id) || new Date(ev.created_at as string) < new Date(pair.created_at)) return err("Nothing to cheer.", 404);
        const { error } = await admin.from("buddy_events").insert({ user_id: user.id, kind: "cheer", label: ev.label, ref_event_id: ev.id });
        if (error) return error.code === "23505" ? NextResponse.json({ ok: true, already: true }) : err("Could not send the cheer", 500);
        return NextResponse.json({ ok: true });
      }

      case "pause": {
        const pair = await pairFor(admin, user.id);
        if (!pair) return err("No buddy", 404);
        const paused = body.paused === true;
        const { error } = await admin.from("buddies").update(pair.user_a === user.id ? { a_paused: paused } : { b_paused: paused }).eq("id", pair.id);
        if (error) throw error;
        return NextResponse.json({ ok: true, paused, was: mePaused(pair, user.id) });
      }

      case "remove": {
        const pair = await pairFor(admin, user.id);
        if (!pair) return NextResponse.json({ ok: true });
        await admin.from("buddies").delete().eq("id", pair.id);
        // Their steps and cheers go with the pair; the next buddy starts clean.
        await admin.from("buddy_events").delete().in("user_id", [pair.user_a, pair.user_b]);
        await admin.from("buddy_snapshots").delete().in("user_id", [pair.user_a, pair.user_b]);
        return NextResponse.json({ ok: true });
      }

      default:
        return err("Not found", 404);
    }
  } catch (e) {
    console.error(`[buddy/${action}]`, e);
    return err("Something went wrong. Try again.", 500);
  }
}
