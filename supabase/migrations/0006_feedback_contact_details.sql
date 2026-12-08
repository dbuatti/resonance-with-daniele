-- Choir feedback: richer answers and optional contact details.
--
-- Run this in the Supabase SQL editor for project xefifvztgeiuvzibiltj
-- before deploying the updated feedback form.
--
-- No policy change needed: anonymous submissions already work in production
-- (checked 8 Dec 2026, an insert from the anon key reaches the foreign key
-- check, so RLS lets it through). Reading responses stays admin-only.

alter table public.event_feedback
  add column if not exists what_worked text[],
  add column if not exists difficulty text,
  add column if not exists bring_friend text,
  add column if not exists come_back text,
  add column if not exists contact_name text,
  add column if not exists contact_email text;
