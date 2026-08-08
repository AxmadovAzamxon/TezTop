const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
(async () => {
  const { data, error } = await supabase.from('product_images').select('*').limit(1);
  console.log("Images:", data, error);
  const { data: pData, error: pError } = await supabase.storage.from('products').list();
  console.log("Storage:", pData, pError);
})();
