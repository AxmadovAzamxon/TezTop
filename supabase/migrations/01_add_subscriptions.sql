-- Add subscription fields to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS subscription_tier text NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro')),
ADD COLUMN IF NOT EXISTS subscription_expires_at timestamp with time zone;

-- We don't need a trigger just yet, since 'free' is default.
-- When a user upgrades to Pro, we can update subscription_tier = 'pro' and set expires_at.
