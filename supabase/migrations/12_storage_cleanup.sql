-- Migration: 12_storage_cleanup.sql

-- 1. Trigger to automatically delete product images from Supabase Storage when a row is deleted
CREATE OR REPLACE FUNCTION public.delete_product_image_from_storage()
RETURNS TRIGGER AS $$
DECLARE
  file_name text;
BEGIN
  -- Extract filename from URL (everything after the last '/')
  file_name := substring(OLD.image_url from '[^/]+$');

  -- Ensure we don't accidentally delete everything if file_name is somehow empty
  IF file_name IS NOT NULL AND file_name != '' THEN
    DELETE FROM storage.objects 
    WHERE bucket_id = 'products' AND name = file_name;
  END IF;

  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_delete_product_image ON public.product_images;
CREATE TRIGGER tr_delete_product_image
AFTER DELETE ON public.product_images
FOR EACH ROW
EXECUTE FUNCTION public.delete_product_image_from_storage();

-- 2. Cron job to automatically delete payment receipts after 72 hours
-- Requires pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Remove the job if it exists to avoid duplicates
SELECT cron.unschedule('delete-old-receipts');

-- Schedule job to run every hour
SELECT cron.schedule(
  'delete-old-receipts',
  '0 * * * *', 
  $$ DELETE FROM storage.objects WHERE bucket_id = 'receipts' AND created_at < NOW() - INTERVAL '72 hours' $$
);
