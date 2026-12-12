-- 20261208170000_card_rewards.sql
-- Card helper, step 1: the reward-card reference list and the cards a person has.
--
-- reward_cards is shared reference data: readable by every signed-in user, no
-- client writes (service role only). It is seeded with NO rates. A later step
-- adds a checked list, with checked_on saying when each row was last verified.
-- Do not put unverified reward rates in here.
--
-- user_cards is private: owner only. account_id points at the person's linked
-- bank account (plaid_accounts), so a transaction can be matched to the card
-- it was paid with (expenses.plaid_account_id = plaid_accounts.plaid_account_id).
--
-- Rates are percent cash-back equivalent (2 = 2%). category_rates keys:
-- groceries, dining, gas, travel. A missing key means the base rate applies.

BEGIN;

CREATE TABLE IF NOT EXISTS public.reward_cards (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name             text NOT NULL,
  issuer           text NOT NULL,
  country          text NOT NULL DEFAULT 'US',
  base_rate        numeric NOT NULL CHECK (base_rate >= 0),
  category_rates   jsonb NOT NULL DEFAULT '{}'::jsonb,
  point_value_cents numeric NOT NULL DEFAULT 1 CHECK (point_value_cents >= 0),
  checked_on       date,
  created_at       timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.reward_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reward cards read" ON public.reward_cards;
CREATE POLICY "reward cards read" ON public.reward_cards
  FOR SELECT TO authenticated USING (true);

-- No client writes: only SELECT is granted, and no write policy exists.
REVOKE ALL ON public.reward_cards FROM anon, authenticated;
GRANT SELECT ON public.reward_cards TO authenticated;

CREATE TABLE IF NOT EXISTS public.user_cards (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reward_card_id        uuid REFERENCES public.reward_cards(id) ON DELETE SET NULL,
  nickname              text,
  custom_base_rate      numeric CHECK (custom_base_rate IS NULL OR custom_base_rate >= 0),
  custom_category_rates jsonb,
  account_id            uuid REFERENCES public.plaid_accounts(id) ON DELETE SET NULL,
  is_on                 boolean NOT NULL DEFAULT true,
  created_at            timestamptz NOT NULL DEFAULT timezone('utc', now())
);
CREATE INDEX IF NOT EXISTS user_cards_user_idx ON public.user_cards (user_id);

ALTER TABLE public.user_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own cards" ON public.user_cards;
CREATE POLICY "Users can read own cards" ON public.user_cards
  FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert own cards" ON public.user_cards;
CREATE POLICY "Users can insert own cards" ON public.user_cards
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own cards" ON public.user_cards;
CREATE POLICY "Users can update own cards" ON public.user_cards
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own cards" ON public.user_cards;
CREATE POLICY "Users can delete own cards" ON public.user_cards
  FOR DELETE USING (auth.uid() = user_id);

COMMIT;
