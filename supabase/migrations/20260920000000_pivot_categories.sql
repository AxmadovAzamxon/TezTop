-- Pivot Categories (Texnika, Telefonlar va Planshetlar, Kiyimlar)

-- 1. Rename Elektronika -> Texnika
UPDATE public.categories 
SET name = 'Texnika', name_uz = 'Texnika', slug = 'texnika' 
WHERE id = '74d5f52f-8b8a-450b-9786-4eacebf181ce';

-- 2. Update category_fields for Texnika to encompass more types
UPDATE public.category_fields 
SET options = '["Televizor","Audio/Kalonka","Kamera","Projektor","Noutbuk","Kompyuter","Maishiy texnika","Oshxona texnikasi","Boshqa"]'::jsonb
WHERE id = 'c4063026-5114-437c-b6ba-8bb5d30b9603';

-- 3. Re-assign existing products from deleted categories to "Texnika" (as a fallback, to prevent FK errors)
UPDATE public.products 
SET category_id = '74d5f52f-8b8a-450b-9786-4eacebf181ce'
WHERE category_id NOT IN (
  '74d5f52f-8b8a-450b-9786-4eacebf181ce', -- Texnika
  'cda49ea2-6cf0-4aa4-b716-4406afeca0c2', -- Telefonlar
  'bbeb8f90-526f-4140-b531-f26ac2fd14da'  -- Kiyimlar
);

-- 4. Delete all other category fields
DELETE FROM public.category_fields 
WHERE category_id NOT IN (
  '74d5f52f-8b8a-450b-9786-4eacebf181ce',
  'cda49ea2-6cf0-4aa4-b716-4406afeca0c2',
  'bbeb8f90-526f-4140-b531-f26ac2fd14da'
);

-- 5. Delete all other categories
DELETE FROM public.categories 
WHERE id NOT IN (
  '74d5f52f-8b8a-450b-9786-4eacebf181ce',
  'cda49ea2-6cf0-4aa4-b716-4406afeca0c2',
  'bbeb8f90-526f-4140-b531-f26ac2fd14da'
);
