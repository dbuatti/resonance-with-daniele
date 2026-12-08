// get-all-attendees.mjs
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://xefifvztgeiuvzibiltj.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  // Get all events
  const { data: events } = await supabase.from('events').select('*').order('date', { ascending: false });
  
  // Get all orders with names
  const { data: orders } = await supabase.from('event_orders').select('*');
  
  // Target emails we're looking for
  const targetEmails = [
    'kerryanddeb@bigpond.com',    // Deb Price
    'nicolelrot@gmail.com',        // Nicole Rotenstein
    'mariasarmas@gmail.com',       // Maria Sarmas Papoulias
    'susanlord2013@gmail.com',     // Susan Lord
  ];

  console.log("=== COMPLETE ATTENDEE LISTS BY EVENT ===\n");
  
  for (const event of events) {
    const eventOrders = orders.filter(o => o.event_id === event.id);
    
    if (eventOrders.length === 0) {
      console.log(`--- ${event.title} (${event.date}) --- NO ORDERS`);
      continue;
    }
    
    // Check which target emails are in this event
    const foundTargets = targetEmails.filter(email => 
      eventOrders.some(o => o.email.toLowerCase() === email.toLowerCase())
    );
    
    if (foundTargets.length > 0) {
      console.log(`--- ${event.title} (${event.date}) --- ${eventOrders.length} attendees ---`);
      console.log(`Target matches: ${foundTargets.length}/4`);
      foundTargets.forEach(email => console.log(`  ✓ ${email}`));
      
      console.log(`\nAll attendees:`);
      eventOrders.forEach((o, i) => {
        const isTarget = targetEmails.includes(o.email.toLowerCase());
        const marker = isTarget ? ' ← TARGET' : '';
        console.log(`  ${i+1}. ${o.first_name} ${o.last_name} (${o.email})${marker}`);
      });
      console.log('');
    }
  }

  // Also show the March 2026 event in detail since it has Nicole Rotenstein
  console.log("=== MARCH 2026 DETAIL (has Nicole Rotenstein) ===");
  const marchEvent = events.find(e => e.id === '54d17c35-27d7-4cf3-aba9-ffe0713ddf7f');
  const marchOrders = orders.filter(o => o.event_id === marchEvent.id);
  marchOrders.forEach((o, i) => {
    console.log(`  ${i+1}. ${o.first_name} ${o.last_name} (${o.email})`);
  });
}

main().catch(e => { console.error(e); process.exit(1); });