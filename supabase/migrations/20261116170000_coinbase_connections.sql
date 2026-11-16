-- Coinbase view-only link. The pasted key is encrypted by the server
-- (COINBASE_KEY_ENC_SECRET) and never readable by the browser.
BEGIN;
CREATE TABLE public.coinbase_connections (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 key_ciphertext text NOT NULL,
 portfolio_uuid text NOT NULL,
 balance_usd numeric NOT NULL DEFAULT 0,
 last_synced_at timestamptz,
 last_error text CHECK (length(last_error) <= 80),
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.coinbase_connections ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.coinbase_connections FROM anon, authenticated;
GRANT ALL ON public.coinbase_connections TO service_role;
COMMIT;
