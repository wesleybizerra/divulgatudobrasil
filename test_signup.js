const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://pzaizfpvgwczgdhoossr.supabase.co', 'sb_publishable_hRP3tQ4cXC_hPoJhF8QmKg_9qUVo1Pb');

async function test() {
  const email = 'admin_user_' + Date.now() + '@example.com';
  const { data, error } = await supabase.auth.signUp({
    email: email,
    password: 'password123',
    options: { data: { username: 'admin_user_' + Date.now(), display_name: 'Admin User' } }
  });
  console.log('Email:', email);
  console.log('Sign up:', data, error);
}
test();