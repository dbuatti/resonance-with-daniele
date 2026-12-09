-- Choir feedback: richer answers and optional contact details.
--
-- APPLIED 9 Dec 2026 via the Supabase SQL editor (project
-- xefifvztgeiuvzibiltj). It had been missed when the updated form shipped,
-- so every submission failed with "Could not find the 'bring_friend' column
-- of 'event_feedback' in the schema cache" (PGRST204). Verified after
-- applying: a form-equivalent anonymous insert returns 201 and the new
-- columns save correctly.
--
-- No policy change needed: the INSERT policy "Users can insert their own
-- feedback" allows user_id IS NULL for anonymous submitters, and the form
-- does a plain insert with no returning clause. Reading stays admin-only.

alter table public.event_feedback
  add column if not exists what_worked text[],
  add column if not exists difficulty text,
  add column if not exists bring_friend text,
  add column if not exists come_back text,
  add column if not exists contact_name text,
  add column if not exists contact_email text;
