// check-louiza.mjs
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://xefifvztgeiuvzibiltj.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  // Check event_orders for Louiza's mobile
  const { data: orders } = await supabase
    .from('event_orders')
    .select('*')
    .eq('email', 'lsvelentzis@gmail.com');
  
  console.log("Orders for lsvelentzis@gmail.com:");
  orders.forEach(o => console.log(JSON.stringify(o, null, 2)));
  
  // Also check profiles
  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', 'lsvelentzis@gmail.com');
  
  console.log("\nProfiles for lsvelentzis@gmail.com:");
  profiles.forEach(p => console.log(JSON.stringify(p, null, 2)));
  
  // Check interest_submissions
  const { data: submissions } = await supabase
    .from('interest_submissions')
    .select('*')
    .eq('email', 'lsvelentzis@gmail.com');
  
  console.log("\nInterest submissions for lsvelentzis@gmail.com:");
  submissions.forEach(s => console.log(JSON.stringify(s, null, 2)));
}

main().catch(e => { console.error(e); process.exit(1); });