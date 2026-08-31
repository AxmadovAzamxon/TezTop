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
-- Migration: 07_admin_and_fixes.sql
-- Fixes critical security issues and adds admin role support

-- ============================================================
-- 1. Fix payment_transactions.status CHECK constraint
-- Add 'pending_verification' and 'rejected' statuses
-- ============================================================
DO $$
BEGIN
  -- Drop old constraint
  ALTER TABLE payment_transactions DROP CONSTRAINT IF EXISTS payment_transactions_status_check;
  -- Add new constraint with all statuses
  ALTER TABLE payment_transactions ADD CONSTRAINT payment_transactions_status_check
    CHECK (status IN ('pending', 'pending_verification', 'completed', 'failed', 'cancelled', 'rejected'));
EXCEPTION WHEN others THEN
  RAISE NOTICE 'payment_transactions status constraint update: %', SQLERRM;
END $$;

-- ============================================================
-- 2. Fix profiles.role CHECK constraint
-- Add 'admin' role support
-- ============================================================
DO $$
BEGIN
  ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
  ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
    CHECK (role IN ('user', 'seller', 'admin'));
EXCEPTION WHEN others THEN
  RAISE NOTICE 'profiles role constraint update: %', SQLERRM;
END $$;

-- ============================================================
-- 3. Admin RLS policies for payment_transactions
-- Admins must be able to read all transactions and update status
-- ============================================================

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Admins can view all transactions" ON payment_transactions;
DROP POLICY IF EXISTS "Admins can update any transaction" ON payment_transactions;
DROP POLICY IF EXISTS "Users can update their pending transactions" ON payment_transactions;

-- Allow admins to view ALL transactions
CREATE POLICY "Admins can view all transactions"
  ON payment_transactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Allow admins to update any transaction (confirm/reject)
CREATE POLICY "Admins can update any transaction"
  ON payment_transactions FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Allow users to update their own PENDING transactions (to pending_verification)
CREATE POLICY "Users can update their pending transactions"
  ON payment_transactions FOR UPDATE
  USING (
    auth.uid() = user_id
    AND status IN ('pending', 'pending_verification')
  );

-- ============================================================
-- 4. Admin RLS policies for profiles
-- Admins must be able to update any user's profile (for subscription activation)
-- ============================================================
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;
CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ============================================================
-- 5. Admin can view all profiles
-- ============================================================
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (
    auth.uid() = id
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ============================================================
-- 6. Create updated_at trigger for payment_transactions
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_payment_transactions_updated_at ON payment_transactions;
CREATE TRIGGER update_payment_transactions_updated_at
  BEFORE UPDATE ON payment_transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 7. Add status index for faster admin queries
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_payment_transactions_status 
  ON payment_transactions (status);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_created_at 
  ON payment_transactions (created_at DESC);

-- ============================================================
-- 8. Notify: Done
-- ============================================================
DO $$
BEGIN
  RAISE NOTICE '✅ Migration 07_admin_and_fixes.sql completed successfully';
END $$;
-- Migration: 08_dual_subscriptions.sql
-- Separates user and seller subscriptions in the profiles table

DO $$
BEGIN
  -- 1. Rename existing columns to seller subscriptions
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='subscription_tier') THEN
    ALTER TABLE profiles RENAME COLUMN subscription_tier TO seller_subscription_tier;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='subscription_expires_at') THEN
    ALTER TABLE profiles RENAME COLUMN subscription_expires_at TO seller_subscription_expires_at;
  END IF;

  -- Update check constraint for seller_subscription_tier if we had one
  ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_subscription_tier_check;
  ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_seller_subscription_tier_check;
  ALTER TABLE profiles ADD CONSTRAINT profiles_seller_subscription_tier_check
    CHECK (seller_subscription_tier IN ('free', 'pro'));

  -- 2. Add new user subscription columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='user_subscription_tier') THEN
    ALTER TABLE profiles ADD COLUMN user_subscription_tier text NOT NULL DEFAULT 'free' CHECK (user_subscription_tier IN ('free', 'premium'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='user_subscription_expires_at') THEN
    ALTER TABLE profiles ADD COLUMN user_subscription_expires_at timestamp with time zone;
  END IF;

  RAISE NOTICE '✅ Migration 08_dual_subscriptions.sql completed successfully';
EXCEPTION WHEN others THEN
  RAISE EXCEPTION 'Migration failed: %', SQLERRM;
END $$;
