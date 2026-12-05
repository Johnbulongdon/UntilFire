-- 20261204170000_freedom_buddy.sql
-- Freedom buddy: one friend you cheer on, and who cheers you on.
--
-- PRIVACY CONTRACT. A buddy can read exactly three things about you and
-- nothing else: how far you are to freedom (a whole percent), how many weeks
-- closer you moved this month, and the NAME of a step you finished (never an
-- amount). None of these tables hold a dollar figure, an account or a
-- transaction, and no policy here touches the money tables (expenses, accounts,
-- goals, user_budget, net_worth_snapshots ...). A buddy therefore cannot read
-- another user's money rows, whatever the client asks for.
--
-- Writes are server-only (service role, behind the /api/buddy routes, which
-- derive every value from the caller's own session). `authenticated` gets
-- SELECT on three tables, gated by RLS, and nothing else.

BEGIN;

-- ─── invites ────────────────────────────────────────────────────────────────
-- Single use (used_at), 14 days (expires_at). The token is the whole secret.
CREATE TABLE IF NOT EXISTS public.buddy_invites (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token       text NOT NULL UNIQUE,
  inviter_id  uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  used_at     timestamptz,
  used_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT timezone('utc', now())
);
CREATE INDEX IF NOT EXISTS buddy_invites_inviter_idx ON public.buddy_invites (inviter_id);

-- ─── pairs ──────────────────────────────────────────────────────────────────
-- user_a is the inviter, user_b the person who accepted. a_paused / b_paused
-- are each person's own "pause sharing" switch.
CREATE TABLE IF NOT EXISTS public.buddies (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a      uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  user_b      uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  a_paused    boolean NOT NULL DEFAULT false,
  b_paused    boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CHECK (user_a <> user_b)
);

-- One buddy per user. The two UNIQUE constraints stop a user appearing twice in
-- the same column; this stops them appearing once in each. The advisory locks
-- make two concurrent accepts serialise rather than both passing the check.
CREATE OR REPLACE FUNCTION public.buddies_one_per_user() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext(LEAST(NEW.user_a, NEW.user_b)::text));
  PERFORM pg_advisory_xact_lock(hashtext(GREATEST(NEW.user_a, NEW.user_b)::text));
  IF EXISTS (
    SELECT 1 FROM public.buddies b
    WHERE b.user_a IN (NEW.user_a, NEW.user_b) OR b.user_b IN (NEW.user_a, NEW.user_b)
  ) THEN
    RAISE EXCEPTION 'already has a buddy' USING ERRCODE = '23505';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS buddies_one_per_user ON public.buddies;
CREATE TRIGGER buddies_one_per_user BEFORE INSERT ON public.buddies
  FOR EACH ROW EXECUTE FUNCTION public.buddies_one_per_user();

-- ─── what a buddy can see ───────────────────────────────────────────────────
-- Whole numbers only: no money column exists here to leak.
CREATE TABLE IF NOT EXISTS public.buddy_snapshots (
  user_id             uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  pct_to_freedom      integer NOT NULL CHECK (pct_to_freedom BETWEEN 0 AND 100),
  weeks_closer_month  integer NOT NULL DEFAULT 0 CHECK (weeks_closer_month BETWEEN 0 AND 520),
  updated_at          timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- A finished step, or a cheer for one. label is a step NAME from a fixed list
-- the server owns ("Top up your safety pot"), never an amount. A cheer points
-- at the step it cheers (ref_event_id); one cheer per step, enforced below.
CREATE TABLE IF NOT EXISTS public.buddy_events (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind           text NOT NULL CHECK (kind IN ('step_done', 'cheer')),
  label          text NOT NULL CHECK (char_length(label) BETWEEN 1 AND 80),
  ref_event_id   uuid REFERENCES public.buddy_events(id) ON DELETE CASCADE,
  day            date NOT NULL DEFAULT (timezone('utc', now()))::date,
  created_at     timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CHECK ((kind = 'cheer') = (ref_event_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS buddy_events_user_idx ON public.buddy_events (user_id, created_at DESC);
-- Max one cheer per step per cheerer.
CREATE UNIQUE INDEX IF NOT EXISTS buddy_events_one_cheer
  ON public.buddy_events (user_id, ref_event_id) WHERE kind = 'cheer';
-- The same step finished twice in a day is one event.
CREATE UNIQUE INDEX IF NOT EXISTS buddy_events_one_step_a_day
  ON public.buddy_events (user_id, label, day) WHERE kind = 'step_done';

-- The month's starting point for "weeks closer". Months to freedom is derived
-- from the user's own money, so it never goes in a table a buddy can read:
-- this one has RLS on and no policy, so only the server touches it.
CREATE TABLE IF NOT EXISTS public.buddy_baselines (
  user_id           uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  month             text NOT NULL,
  months_to_freedom numeric(8, 2) NOT NULL,
  updated_at        timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ─── RLS ────────────────────────────────────────────────────────────────────
ALTER TABLE public.buddy_invites   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buddies         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buddy_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buddy_events    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buddy_baselines ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.buddy_invites, public.buddies, public.buddy_snapshots,
              public.buddy_events, public.buddy_baselines FROM anon, authenticated;
GRANT ALL ON public.buddy_invites, public.buddies, public.buddy_snapshots,
             public.buddy_events, public.buddy_baselines TO service_role;
GRANT SELECT ON public.buddies, public.buddy_snapshots, public.buddy_events TO authenticated;

-- True when viewer and owner are a pair and NEITHER has paused sharing.
-- SECURITY DEFINER so the policy can read buddies without recursing into its
-- own RLS; it returns a boolean and exposes nothing else.
CREATE OR REPLACE FUNCTION public.is_active_buddy(viewer uuid, owner uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.buddies b
    WHERE ((b.user_a = viewer AND b.user_b = owner) OR (b.user_a = owner AND b.user_b = viewer))
      AND NOT b.a_paused AND NOT b.b_paused
  );
$$;
REVOKE ALL ON FUNCTION public.is_active_buddy(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_active_buddy(uuid, uuid) TO authenticated, service_role;

-- You see your own pair row (to read your paused switch); nobody else's.
DROP POLICY IF EXISTS "buddies member select" ON public.buddies;
CREATE POLICY "buddies member select" ON public.buddies
  FOR SELECT TO authenticated USING (auth.uid() IN (user_a, user_b));

-- Your own snapshot, or your buddy's while the pair is active and unpaused.
DROP POLICY IF EXISTS "buddy snapshots select" ON public.buddy_snapshots;
CREATE POLICY "buddy snapshots select" ON public.buddy_snapshots
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_active_buddy(auth.uid(), user_id));

DROP POLICY IF EXISTS "buddy events select" ON public.buddy_events;
CREATE POLICY "buddy events select" ON public.buddy_events
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_active_buddy(auth.uid(), user_id));

COMMIT;
