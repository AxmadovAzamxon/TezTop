-- Ensure the products bucket is public
UPDATE storage.buckets SET public = true WHERE id = 'products';

-- Fix Storage Objects Select Policy
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING ( bucket_id = 'products' );

-- Fix Product Images Select Policy
DROP POLICY IF EXISTS "Product images are viewable by everyone" ON public.product_images;
CREATE POLICY "Product images are viewable by everyone" 
ON public.product_images FOR SELECT 
USING (true);
