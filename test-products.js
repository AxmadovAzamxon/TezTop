const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf-8');
const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/);
const keyMatch = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.*)/);
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(urlMatch[1], keyMatch[1]);

async function main() {
  const { data: products } = await supabase.from('products').select('*');
  console.log("Total products:", products?.length);
  const { data: stores } = await supabase.from('stores').select('*');
  console.log("Total stores:", stores?.length);
}
main();
