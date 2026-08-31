const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const envLocal = fs.readFileSync('.env.local', 'utf8');
const envs = Object.fromEntries(envLocal.split('\n').filter(l => l.includes('=')).map(l => l.split('=')));
const supabaseUrl = envs.NEXT_PUBLIC_SUPABASE_URL || 'https://yebvsglyyltlhfuvkmht.supabase.co';
const supabaseKey = envs.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllYnZzZ2x5eWx0bGhmdXZrbWh0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NTM5NjUxNywiZXhwIjoyMTAwOTcyNTE3fQ.UsVoYP_qIEl65_1N9m3oCMRJYB0Q7alVqRU2HsSFhIc';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data: p } = await supabase.from('products').select('id').ilike('name', '%test%');
  if (p && p.length > 0) {
    for (const prod of p) {
      await supabase.from('product_images').insert({
        product_id: prod.id,
        image_url: 'https://utfs.io/f/b15a6b09-0f4b-4b2a-89a7-9f9024f22e84-1zbfv.png',
        is_primary: true,
        sort_order: 0
      });
    }
    console.log("Fixed dummy images for test products.");
  }
}
check();
