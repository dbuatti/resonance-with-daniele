// check-all-tables.mjs
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://xefifvztgeiuvzibiltj.supabase.co";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  // Get all tables by trying common ones
  const tables = [
    'events',
    'event_orders',
    'profiles',
    'event_feedback',
    'interest_submissions',
    'event_expenses',
    'repertoire_research',
    'repertoire_ideas',
    'admin_notes',
    'announcements',
    'issue_reports',
    'resource_folders',
    'resources',
  ];
  
  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*').limit(5);
    if (error) {
      console.log(`\n${table}: ERROR - ${error.message}`);
    } else {
      console.log(`\n${table}: ${data.length} rows (showing first 5)`);
      data.forEach((row, i) => {
        console.log(`  [${i}]`, JSON.stringify(row).substring(0, 200));
      });
    }
  }
}

main().catch(e => { console.error(e); process.exit(1); });