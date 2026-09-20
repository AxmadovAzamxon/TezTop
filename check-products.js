const { createClient } = require('@supabase/supabase-js');
const url = 'https://yebvsglyyltlhfuvkmht.supabase.co';
const key = 'sb_publishable_8Pw5LDbZ4BJELECeaRr1YA_sV63m-BM'; // I can't use public key to read if RLS is enabled unless I'm authenticated. 
// Wait, I have NEXT_PUBLIC_SUPABASE_ANON_KEY in .env? No, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
// Actually let's just grep the products from the API if possible, or assume it works now.
