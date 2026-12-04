"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button, Card } from "@/components/ui";
import { BUDDY_INVITE_KEY, BUDDY_NEVER, BUDDY_SEES } from "@/lib/buddy-shared";
import { acceptBuddyInvite, previewBuddyInvite, refreshBuddy, resetBuddy } from "@/app/dashboard/useBuddy";

/**
 * A freedom buddy invite. Signed in: say who it is from, accept on a tap.
 * Signed out: keep the token through sign-up (the login page takes no return
 * path, so the dashboard hands the person back here), then accept. One buddy
 * each, single-use link, 14 days: the server enforces all three.
 */
type State =
  | { kind: "loading" }
  | { kind: "needs-auth" }
  | { kind: "confirm"; from: string | null }
  | { kind: "accepting" }
  | { kind: "done"; name: string }
  | { kind: "error"; message: string };

const clear = () => { try { localStorage.removeItem(BUDDY_INVITE_KEY); } catch { /* private mode */ } };

export default function BuddyInvitePage() {
  const router = useRouter();
  const { token: raw } = useParams<{ token: string }>();
  const token = decodeURIComponent(String(raw ?? ""));
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    if (!token) { setState({ kind: "error", message: "This link is missing its invite code." }); return; }
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        try { localStorage.setItem(BUDDY_INVITE_KEY, token); } catch { /* private mode */ }
        setState({ kind: "needs-auth" });
        return;
      }
      try {
        const { from } = await previewBuddyInvite(token);
        setState({ kind: "confirm", from });
      } catch (e) {
        clear();
        setState({ kind: "error", message: e instanceof Error ? e.message : "This invite link isn't valid." });
      }
    });
  }, [token]);

  const accept = useCallback(async () => {
    setState({ kind: "accepting" });
    try {
      const { name } = await acceptBuddyInvite(token);
      clear(); resetBuddy(); void refreshBuddy();
      setState({ kind: "done", name });
    } catch (e) {
      clear();
      setState({ kind: "error", message: e instanceof Error ? e.message : "Could not connect you. Try again." });
    }
  }, [token]);

  return (
    <main style={{ minHeight: "100vh", background: "var(--uf-ground)", display: "flex", alignItems: "center", justifyContent: "center", padding: "var(--uf-s4)" }}>
      <Card style={{ maxWidth: 460, width: "100%", display: "grid", gap: "var(--uf-s4)" }}>
        {state.kind === "loading" || state.kind === "accepting" ? (
          <p className="uf-t-body" role="status" style={{ margin: 0, color: "var(--uf-ink-2)" }}>{state.kind === "accepting" ? "Connecting…" : "Checking your invite…"}</p>
        ) : state.kind === "needs-auth" ? (
          <>
            <h1 className="uf-t-h2" style={{ margin: 0 }}>A friend wants to be your freedom buddy</h1>
            <p className="uf-t-body" style={{ margin: 0, color: "var(--uf-ink-2)" }}>One friend. You cheer each other on. Make your free account first; you will come straight back here to say yes.</p>
            <Button variant="primary" fullWidth onClick={() => router.push("/login")}>Sign up to accept</Button>
          </>
        ) : state.kind === "confirm" ? (
          <>
            <h1 className="uf-t-h2" style={{ margin: 0 }}>{state.from ? `Be ${state.from}’s freedom buddy?` : "Be a freedom buddy?"}</h1>
            <p className="uf-t-body" style={{ margin: 0, color: "var(--uf-ink-2)" }}>One friend. You cheer each other on.</p>
            <div className="uf-t-small" style={{ display: "grid", gap: 6, color: "var(--uf-ink-2)" }}>
              <span><b style={{ color: "var(--uf-ink)" }}>They see:</b> {BUDDY_SEES.join(" · ")}</span>
              <span><b style={{ color: "var(--uf-ink)" }}>Never:</b> {BUDDY_NEVER.join(" · ")}</span>
              <span>You can pause sharing or remove each other any time in Profile.</span>
            </div>
            <Button variant="primary" fullWidth onClick={() => void accept()}>Yes, be buddies</Button>
            <Button variant="secondary" fullWidth onClick={() => { clear(); router.push("/dashboard"); }}>Not now</Button>
          </>
        ) : state.kind === "done" ? (
          <>
            <h1 className="uf-t-h2" style={{ margin: 0 }}>You and {state.name} are buddies 👏</h1>
            <p className="uf-t-body" style={{ margin: 0, color: "var(--uf-ink-2)" }}>Their progress shows on Home. When one of you finishes a step, the other can send a cheer.</p>
            <Button variant="primary" fullWidth onClick={() => router.push("/dashboard")}>Open Home</Button>
          </>
        ) : (
          <>
            <h1 className="uf-t-h2" style={{ margin: 0 }}>That didn&rsquo;t work</h1>
            <p className="uf-t-body" role="alert" style={{ margin: 0, color: "var(--uf-ink-2)" }}>{state.message}</p>
            <Button variant="primary" fullWidth onClick={() => router.push("/dashboard")}>Go to your dashboard</Button>
          </>
        )}
      </Card>
    </main>
  );
}
