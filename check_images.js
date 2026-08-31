const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const envLocal = fs.readFileSync('.env.local', 'utf8');
const envs = Object.fromEntries(envLocal.split('\n').filter(l => l.includes('=')).map(l => l.split('=')));
const supabaseUrl = envs.NEXT_PUBLIC_SUPABASE_URL || 'https://yebvsglyyltlhfuvkmht.supabase.co';
const supabaseKey = envs.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data: store } = await supabase.from('stores').select('seller_id').limit(1).single();
  console.log("Seller ID:", store.seller_id);
  
  // Create a JWT for this user
  // We can just use anon key and auth.signInWithPassword if we knew it, but we can't.
  // Instead, let's create a temporary function to test RLS
  const { error } = await supabase.rpc('execute_sql', { sql_query: `
    CREATE OR REPLACE FUNCTION test_rls(test_uid uuid, test_product_id uuid) RETURNS boolean AS $$
    BEGIN
      -- mock the RLS check
      RETURN EXISTS (
         SELECT 1 FROM products p JOIN stores s ON s.id = p.store_id
         WHERE p.id = test_product_id AND s.seller_id = test_uid
      );
    END;
    $$ LANGUAGE plpgsql;
  `});
  console.log(error);
}
check();
