require('dotenv').config({ path: './.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function test() {
  const { data, error } = await supabase.auth.signUp({
    email: 'test' + Date.now() + '@example.com',
    password: 'password123',
    options: {
      data: {
        full_name: 'Test User'
      }
    }
  });
  if (error) {
    console.error("Error:", error);
    console.error("Stringified:", JSON.stringify(error));
  } else {
    console.log("Success:", data);
  }
}
test();
