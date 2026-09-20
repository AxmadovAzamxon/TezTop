-- Seed Categories and Category Fields for Pivot (MVP)

DELETE FROM public.category_fields;
DELETE FROM public.categories;

-- 1. Texnika
INSERT INTO public.categories (id, name, name_uz, slug, icon) VALUES ('74d5f52f-8b8a-450b-9786-4eacebf181ce', 'Texnika', 'Texnika', 'texnika', null);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('f0d9b48e-0bb7-499f-9a0f-e9c13c3690b4', '74d5f52f-8b8a-450b-9786-4eacebf181ce', 'O''lchov birligi', 'unit', 'select', true, '["dona","to''plam"]'::jsonb);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('c4063026-5114-437c-b6ba-8bb5d30b9603', '74d5f52f-8b8a-450b-9786-4eacebf181ce', 'Kategoriya turi', 'kategoriya-turi', 'select', true, '["Televizor","Audio/Kalonka","Kamera","Projektor","Noutbuk","Kompyuter","Maishiy texnika","Oshxona texnikasi","Boshqa"]'::jsonb);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required) VALUES ('0cf6a597-5537-42e4-9d58-ebb5e4aae4d2', '74d5f52f-8b8a-450b-9786-4eacebf181ce', 'Brend', 'brend', 'text', true);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('b895e149-2f5b-4c04-bf4e-2bb5ac465c11', '74d5f52f-8b8a-450b-9786-4eacebf181ce', 'Holati', 'holati', 'select', true, '["Yangi","Ishlatilgan (B/U)"]'::jsonb);

-- 2. Telefonlar va Planshetlar
INSERT INTO public.categories (id, name, name_uz, slug, icon) VALUES ('cda49ea2-6cf0-4aa4-b716-4406afeca0c2', 'Telefonlar va Planshetlar', 'Telefonlar va Planshetlar', 'telefonlar-va-planshetlar', null);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('2adb2f5d-e969-4927-8a78-9fa1fc6013e7', 'cda49ea2-6cf0-4aa4-b716-4406afeca0c2', 'O''lchov birligi', 'unit', 'select', true, '["dona"]'::jsonb);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('8d8f0739-4582-4ffb-93f0-cab86a877cf8', 'cda49ea2-6cf0-4aa4-b716-4406afeca0c2', 'Brend', 'brend', 'select', true, '["Apple","Samsung","Xiaomi","Honor","Vivo","Realme","Boshqa"]'::jsonb);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('26821101-e5b8-4f37-9ddd-cae084dc6b3d', 'cda49ea2-6cf0-4aa4-b716-4406afeca0c2', 'Doimiy xotira (ROM)', 'doimiy-xotira-rom', 'select', true, '["64 GB","128 GB","256 GB","512 GB","1 TB","Boshqa"]'::jsonb);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('8027da40-42b4-4d3c-ba3e-d68e6ddb05eb', 'cda49ea2-6cf0-4aa4-b716-4406afeca0c2', 'Tezkor xotira (RAM)', 'tezkor-xotira-ram', 'select', true, '["4 GB","6 GB","8 GB","12 GB","16 GB","Boshqa"]'::jsonb);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('b23853dc-5acb-46a1-9bae-572b72672d08', 'cda49ea2-6cf0-4aa4-b716-4406afeca0c2', 'Holati', 'holati', 'select', true, '["Yangi","Ishlatilgan (B/U)"]'::jsonb);

-- 3. Kiyimlar
INSERT INTO public.categories (id, name, name_uz, slug, icon) VALUES ('bbeb8f90-526f-4140-b531-f26ac2fd14da', 'Kiyimlar', 'Kiyimlar', 'kiyimlar', null);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('f3abe7b9-732e-4392-b73e-7ed175a77b77', 'bbeb8f90-526f-4140-b531-f26ac2fd14da', 'O''lchov birligi', 'unit', 'select', true, '["dona","to''plam","juft"]'::jsonb);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('45365da9-a020-4038-9778-09eccdecd68a', 'bbeb8f90-526f-4140-b531-f26ac2fd14da', 'Razmer / O''lcham', 'razmer--olcham', 'select', true, '["XS","S","M","L","XL","XXL","3XL","36","38","40","42","44","Boshqa"]'::jsonb);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('db131854-b855-481a-aeeb-91fd18797743', 'bbeb8f90-526f-4140-b531-f26ac2fd14da', 'Jins', 'jins', 'select', true, '["Erkaklar","Ayollar","Bolalar","Unisex"]'::jsonb);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('2acd1f64-03e7-4809-a79d-af00d61f5193', 'bbeb8f90-526f-4140-b531-f26ac2fd14da', 'Mavsum', 'mavsum', 'select', true, '["Yozgi","Qishki","Bahor/Kuz","Mavsumsiz (Har mavsumiy)"]'::jsonb);
INSERT INTO public.category_fields (id, category_id, field_name, field_key, field_type, is_required, options) VALUES ('1b24e186-2ea4-455d-908c-326637486c17', 'bbeb8f90-526f-4140-b531-f26ac2fd14da', 'Rangi', 'rangi', 'select', true, '["Oq","Qora","Ko''k","Qizil","Yashil","Sariq","Jigarrang","Boshqa"]'::jsonb);
