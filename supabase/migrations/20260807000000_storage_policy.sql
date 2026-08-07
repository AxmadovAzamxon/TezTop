-- 1. Create products bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Drop existing policies to avoid "already exists" error
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Sellers can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Sellers can update their images" ON storage.objects;
DROP POLICY IF EXISTS "Sellers can delete their images" ON storage.objects;

-- 3. Allow public access to view images
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING ( bucket_id = 'products' );

-- 4. Allow authenticated sellers to upload images
CREATE POLICY "Sellers can upload images" 
ON storage.objects FOR INSERT 
WITH CHECK ( bucket_id = 'products' AND auth.role() = 'authenticated' );

-- 5. Allow sellers to update and delete their own images
CREATE POLICY "Sellers can update their images" 
ON storage.objects FOR UPDATE 
USING ( bucket_id = 'products' AND auth.role() = 'authenticated' );

CREATE POLICY "Sellers can delete their images" 
ON storage.objects FOR DELETE 
USING ( bucket_id = 'products' AND auth.role() = 'authenticated' );
