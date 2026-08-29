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
