-- Migration: 09_add_tags_to_products.sql
-- Add tags column to products table

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='tags') THEN
    ALTER TABLE products ADD COLUMN tags text[] DEFAULT '{}';
  END IF;

  RAISE NOTICE '✅ Migration 09_add_tags_to_products.sql completed successfully';
EXCEPTION WHEN others THEN
  RAISE EXCEPTION 'Migration failed: %', SQLERRM;
END $$;
