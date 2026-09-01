const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const envLocal = fs.readFileSync('.env.local', 'utf8');
const envs = Object.fromEntries(envLocal.split('\n').filter(l => l.includes('=')).map(l => l.split('=')));
const supabaseUrl = envs.NEXT_PUBLIC_SUPABASE_URL || 'https://yebvsglyyltlhfuvkmht.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllYnZzZ2x5eWx0bGhmdXZrbWh0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NTM5NjUxNywiZXhwIjoyMTAwOTcyNTE3fQ.UsVoYP_qIEl65_1N9m3oCMRJYB0Q7alVqRU2HsSFhIc';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data, error } = await supabase.from('platform_payment_settings').select('*');
  console.log("Settings:", data);
}
check();
