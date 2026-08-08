const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
async function run() {
  const { data: cats } = await supabase.from('categories').select('*');
  console.log('Categories:', cats?.length);
  console.log(cats);
  const { data: fields } = await supabase.from('category_fields').select('*');
  console.log('Fields:', fields?.length);
  console.log(fields);
}
run();
