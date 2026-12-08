// find-choir-day.mjs
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://xefifvztgeiuvzibiltj.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseKey) {
  console.log("No Supabase key found");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  // First, let's get all events to find the choir day
  const { data: events, error: eventsError } = await supabase
    .from('events')
    .select('*')
    .order('date', { ascending: false });

  if (eventsError) {
    console.error("Events error:", eventsError);
    return;
  }
  
  console.log("=== EVENTS ===");
  events.forEach(e => console.log(`ID: ${e.id}, Title: ${e.title}, Date: ${e.date}, Location: ${e.location}`));

  // Now let's check event_orders to see attendance
  const { data: orders, error: ordersError } = await supabase
    .from('event_orders')
    .select('*');

  if (ordersError) {
    console.error("Orders error:", ordersError);
    return;
  }
  
  // Check profiles for the specific names
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('*');

  if (profilesError) {
    console.error("Profiles error:", profilesError);
    return;
  }
  
  // Now let's find which event has the specific people
  // Target emails we're looking for:
  // kerryanddeb@bigpond.com - likely Deb Price (and Kerry)
  // nicolelrot@gmail.com - Nicole Smith (or Nicole Rammesh)
  // mariasarmas@gmail.com - Maria
  // susanlord2013@gmail.com - Susan Lord
  
  const targetEmails = [
    'kerryanddeb@bigpond.com',
    'nicolelrot@gmail.com',
    'mariasarmas@gmail.com',
    'susanlord2013@gmail.com'
  ];
  
  console.log("\n=== CHECKING EACH EVENT FOR TARGET ATTENDEES ===");
  
  for (const event of events) {
    const eventOrders = orders.filter(o => o.event_id === event.id);
    const eventEmails = eventOrders.map(o => o.email.toLowerCase());
    
    // Check which target emails are in this event
    const foundTargets = targetEmails.filter(email => eventEmails.includes(email.toLowerCase()));
    
    if (foundTargets.length > 0) {
      // Get profiles for these emails
      const eventProfiles = profiles.filter(p => p.email && eventEmails.includes(p.email.toLowerCase()));
      
      console.log(`\n--- EVENT: ${event.title} (${event.date}) ---`);
      console.log(`Location: ${event.location || 'Not specified'}`);
      console.log(`Target attendees found: ${foundTargets.length}/4`);
      foundTargets.forEach(email => console.log(`  ✓ ${email}`));
      
      console.log(`\nAll attendees (${eventProfiles.length}):`);
      eventProfiles.forEach(p => {
        const name = p.first_name || p.last_name ? `${p.first_name || ''} ${p.last_name || ''}`.trim() : '(no name)';
        console.log(`  - ${name} (${p.email})`);
      });
      
      // Also show orders without profiles
      const emailsWithProfiles = new Set(eventProfiles.map(p => p.email.toLowerCase()));
      const ordersWithoutProfiles = eventOrders.filter(o => !emailsWithProfiles.has(o.email.toLowerCase()));
      if (ordersWithoutProfiles.length > 0) {
        console.log(`\nAdditional orders without profiles:`);
        ordersWithoutProfiles.forEach(o => console.log(`  - ${o.email}`));
      }
    }
  }
  
  // Also show the profiles for the target emails
  console.log("\n=== PROFILES FOR TARGET EMAILS ===");
  for (const email of targetEmails) {
    const profile = profiles.find(p => p.email?.toLowerCase() === email.toLowerCase());
    if (profile) {
      console.log(`${email}: ${profile.first_name} ${profile.last_name}`);
    } else {
      console.log(`${email}: No profile found`);
    }
  }
}

main().catch(e => { console.error(e); process.exit(1); });