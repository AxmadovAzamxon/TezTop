-- Recover orphaned images from storage to product_images
DO $$
DECLARE
    obj RECORD;
    prod_id UUID;
    img_url TEXT;
BEGIN
    FOR obj IN SELECT * FROM storage.objects WHERE bucket_id = 'products'
    LOOP
        BEGIN
            -- Extract product_id from the first part of the path (e.g. uuid/filename.ext)
            prod_id := (string_to_array(obj.name, '/'))[1]::UUID;
            
            -- Generate the public URL
            img_url := 'https://yebvsglyyltlhfuvkmht.supabase.co/storage/v1/object/public/products/' || obj.name;
            
            -- Insert into product_images if it doesn't already exist for this product and url
            IF NOT EXISTS (SELECT 1 FROM public.product_images WHERE image_url = img_url) THEN
                INSERT INTO public.product_images (product_id, image_url, is_primary, sort_order)
                VALUES (prod_id, img_url, true, 0);
            END IF;
        EXCEPTION WHEN OTHERS THEN
            -- Ignore errors (e.g., if the path doesn't start with a valid UUID)
        END;
    END LOOP;
END;
$$;
