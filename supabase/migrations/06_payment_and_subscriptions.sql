-- Migration: 06_payment_and_subscriptions.sql
-- Enables P2P & Linked Card Subscription System with Auto-Renewal, Card Management, and Future-Proof Merchant Architecture

-- 1. User Linked Payment Cards
CREATE TABLE IF NOT EXISTS user_payment_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_pan_masked TEXT NOT NULL,
  card_holder TEXT NOT NULL,
  card_type TEXT NOT NULL CHECK (card_type IN ('uzcard', 'humo', 'visa', 'mastercard', 'other')),
  exp_month TEXT NOT NULL,
  exp_year TEXT NOT NULL,
  card_token TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_cards_user_id ON user_payment_cards (user_id);

-- Enable RLS on user_payment_cards
ALTER TABLE user_payment_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own payment cards" ON user_payment_cards;
CREATE POLICY "Users can view their own payment cards"
  ON user_payment_cards FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own payment cards" ON user_payment_cards;
CREATE POLICY "Users can insert their own payment cards"
  ON user_payment_cards FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own payment cards" ON user_payment_cards;
CREATE POLICY "Users can update their own payment cards"
  ON user_payment_cards FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own payment cards" ON user_payment_cards;
CREATE POLICY "Users can delete their own payment cards"
  ON user_payment_cards FOR DELETE
  USING (auth.uid() = user_id);


-- 2. Extend Profiles for Auto-Renewal and Default Card
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS default_card_id UUID REFERENCES user_payment_cards(id) ON DELETE SET NULL;


-- 3. Payment Transactions Table
CREATE TABLE IF NOT EXISTS payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'UZS',
  tier TEXT NOT NULL CHECK (tier IN ('pro', 'premium')),
  duration_days INTEGER NOT NULL DEFAULT 30,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('p2p_card', 'linked_card', 'promocode', 'merchant')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
  card_id UUID REFERENCES user_payment_cards(id) ON DELETE SET NULL,
  reference_code TEXT NOT NULL UNIQUE,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_user_id ON payment_transactions (user_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_reference ON payment_transactions (reference_code);

-- Enable RLS on payment_transactions
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own transactions" ON payment_transactions;
CREATE POLICY "Users can view their own transactions"
  ON payment_transactions FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own transactions" ON payment_transactions;
CREATE POLICY "Users can insert their own transactions"
  ON payment_transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);


-- 4. Platform Payment Settings (Configurable Platform Card & Provider)
CREATE TABLE IF NOT EXISTS platform_payment_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_mode TEXT NOT NULL DEFAULT 'p2p' CHECK (payment_mode IN ('p2p', 'merchant')),
  p2p_card_number TEXT NOT NULL DEFAULT '8600 0000 0000 0000',
  p2p_card_holder TEXT NOT NULL DEFAULT 'TEZTOP RASMIY',
  p2p_card_bank TEXT NOT NULL DEFAULT 'TBC / Kapitalbank',
  merchant_provider TEXT NOT NULL DEFAULT 'payme' CHECK (merchant_provider IN ('payme', 'click', 'uzum', 'octo')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on platform_payment_settings
ALTER TABLE platform_payment_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone authenticated can view platform payment settings" ON platform_payment_settings;
CREATE POLICY "Anyone authenticated can view platform payment settings"
  ON platform_payment_settings FOR SELECT
  USING (auth.role() = 'authenticated');

-- Insert default row if not exists
INSERT INTO platform_payment_settings (p2p_card_number, p2p_card_holder, p2p_card_bank, payment_mode)
SELECT '8600 1234 5678 9012', 'TEZTOP RASMIY HISOBI', 'TBC Bank', 'p2p'
WHERE NOT EXISTS (SELECT 1 FROM platform_payment_settings);
