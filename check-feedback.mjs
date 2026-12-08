// check-feedback.mjs
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://xefifvztgeiuvzibiltj.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  // Check event_feedback for all events
  const { data: feedback, error: fbError } = await supabase
    .from('event_feedback')
    .select('*');

  if (fbError) {
    console.error("Feedback error:", fbError);
    return;
  }
  
  console.log(`=== EVENT FEEDBACK (${feedback.length} entries) ===`);
  
  // Group by event
  const byEvent = {};
  feedback.forEach(f => {
    if (!byEvent[f.event_id]) byEvent[f.event_id] = [];
    byEvent[f.event_id].push(f);
  });
  
  for (const [eventId, entries] of Object.entries(byEvent)) {
    console.log(`\n--- Event: ${eventId} (${entries.length} feedback entries) ---`);
    entries.forEach(f => {
      console.log(`  User: ${f.user_id}, First time: ${f.is_first_time}, Anonymous: ${f.is_anonymous}`);
      console.log(`  Enjoyed: ${f.enjoyed_most?.substring(0, 80)}...`);
    });
  }

  // Also check interest_submissions for names like Melissa, Rhiannon, etc.
  const { data: submissions } = await supabase
    .from('interest_submissions')
    .select('*');
  
  console.log(`\n=== INTEREST SUBMISSIONS (${submissions.length}) ===`);
  submissions.forEach(s => console.log(`${s.first_name} ${s.last_name} (${s.email})`));
}

main().catch(e => { console.error(e); process.exit(1); });