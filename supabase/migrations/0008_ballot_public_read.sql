-- Let signed out visitors read the ballot songs on the poll page.
--
-- The ballot page invites visitors to log in to vote, so the shortlist
-- itself should be visible before sign in. This adds an anon read policy
-- limited to ballot rows only. Signed in members keep their existing
-- access, and nothing off the ballot is exposed.
--
-- Run this in the Supabase SQL editor for project xefifvztgeiuvzibiltj.
-- Safe to re-run. Depends on migration 0007 (is_on_ballot column).

DROP POLICY IF EXISTS "Anyone can read ballot songs" ON public.song_suggestions;
CREATE POLICY "Anyone can read ballot songs"
  ON public.song_suggestions
  FOR SELECT TO anon, authenticated
  USING (is_on_ballot = true);
