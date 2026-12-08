// check-sept.mjs
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://xefifvztgeiuvzibiltj.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  // Check September 2026 event specifically
  const septEventId = '0ca2fb3c-8447-4a42-aeb2-f73aaba3fd5f';
  
  const { data: orders, error: ordersError } = await supabase
    .from('event_orders')
    .select('*')
    .eq('event_id', septEventId);

  if (ordersError) {
    console.error("Orders error:", ordersError);
    return;
  }
  
  console.log(`=== ORDERS FOR SEPTEMBER '26 (${septEventId}) ===`);
  if (orders.length === 0) {
    console.log("No orders found!");
  } else {
    orders.forEach(o => console.log(`Email: ${o.email}`));
  }

  // Also get profiles for these emails
  if (orders.length > 0) {
    const emails = orders.map(o => o.email);
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .in('email', emails);
    
    console.log("\n=== PROFILES FOR THESE EMAILS ===");
    profiles?.forEach(p => console.log(`${p.first_name} ${p.last_name} (${p.email})`));
  }

  // Also check June 2026
  const juneEventId = 'fa0f9663-18ed-421c-bef3-f4ce1c573e42';
  const { data: juneOrders } = await supabase
    .from('event_orders')
    .select('*')
    .eq('event_id', juneEventId);
  
  console.log(`\n=== ORDERS FOR JUNE 2026 (${juneEventId}) ===`);
  if (juneOrders.length === 0) {
    console.log("No orders found!");
  } else {
    juneOrders.forEach(o => console.log(`Email: ${o.email}`));
  }
  
  if (juneOrders.length > 0) {
    const emails = juneOrders.map(o => o.email);
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .in('email', emails);
    
    console.log("\n=== PROFILES FOR THESE EMAILS ===");
    profiles?.forEach(p => console.log(`${p.first_name} ${p.last_name} (${p.email})`));
  }
}

main().catch(e => { console.error(e); process.exit(1); });