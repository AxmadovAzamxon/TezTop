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
