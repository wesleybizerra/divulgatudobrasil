const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://pzaizfpvgwczgdhoossr.supabase.co', 'sb_publishable_hRP3tQ4cXC_hPoJhF8QmKg_9qUVo1Pb');

async function test() {
  // Try to sign up a test user with valid email
  const { data, error } = await supabase.auth.signUp({
    email: 'testadmin@example.com',
    password: 'password123',
    options: { data: { username: 'admin_test', display_name: 'Admin Test' } }
  });
  console.log('Sign up:', data, error);
}
test();