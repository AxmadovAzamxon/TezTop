-- 003_rls_security_audit.sql
-- Kiberxavfsizlik Mutaxassisi tomonidan tavsiya etilgan RLS siyosatlari.

-- 1. STORES table
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Stores are viewable by everyone" 
ON public.stores FOR SELECT 
USING (true);

CREATE POLICY "Sellers can create their own store" 
ON public.stores FOR INSERT 
WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their own store" 
ON public.stores FOR UPDATE 
USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete their own store" 
ON public.stores FOR DELETE 
USING (auth.uid() = seller_id);


-- 2. PRODUCTS table
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products are viewable by everyone if available" 
ON public.products FOR SELECT 
USING (is_available = true OR auth.uid() IN (SELECT seller_id FROM public.stores WHERE id = store_id));

CREATE POLICY "Sellers can insert their own products" 
ON public.products FOR INSERT 
WITH CHECK (auth.uid() IN (SELECT seller_id FROM public.stores WHERE id = store_id));

CREATE POLICY "Sellers can update their own products" 
ON public.products FOR UPDATE 
USING (auth.uid() IN (SELECT seller_id FROM public.stores WHERE id = store_id));

CREATE POLICY "Sellers can delete their own products" 
ON public.products FOR DELETE 
USING (auth.uid() IN (SELECT seller_id FROM public.stores WHERE id = store_id));


-- 3. PRODUCT_IMAGES table
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Product images are viewable by everyone" 
ON public.product_images FOR SELECT 
USING (true);

CREATE POLICY "Sellers can manage product images" 
ON public.product_images FOR ALL 
USING (auth.uid() IN (
  SELECT s.seller_id FROM public.stores s 
  JOIN public.products p ON p.store_id = s.id 
  WHERE p.id = product_id
));


-- 4. REVIEWS table
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reviews are viewable by everyone" 
ON public.reviews FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can insert reviews" 
ON public.reviews FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reviews" 
ON public.reviews FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reviews" 
ON public.reviews FOR DELETE 
USING (auth.uid() = user_id);
