-- One ballot, two lists merged.
--
-- song_suggestions stays the single voting table. Add a ballot flag so members
-- only see and vote on the shortlist Daniele has promoted. Archived ideas stay
-- in repertoire_ideas and remain visible to admin only.
--
-- Run this in the Supabase SQL editor for project xefifvztgeiuvzibiltj
-- before deploying the updated choir app. Safe to re-run.
--
-- No policy change needed: members already read song_suggestions and insert
-- user_song_votes in production. All existing votes and totals are preserved.

-- 1. Ballot visibility flag, default off. Nothing reaches the public ballot
--    until Daniele promotes it.
ALTER TABLE public.song_suggestions
  ADD COLUMN IF NOT EXISTS is_on_ballot BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS source_idea_id UUID;

CREATE INDEX IF NOT EXISTS idx_song_suggestions_ballot
  ON public.song_suggestions (is_on_ballot, total_votes DESC);

-- 2. Dedupe the two pairs. Keep the song_suggestions row, fold in the
--    arrangement source from the matching repertoire idea, then archive the
--    idea by status change. No rows are deleted and no votes are touched.

-- Pair A: Somewhere Over the Rainbow
-- Keep song_suggestions 15479163, archive repertoire_ideas 73e99f6a.
UPDATE public.song_suggestions
SET reason = 'Scanned choral score (pages 7-12) available — a hopeful, big group singalong.',
    source_idea_id = '73e99f6a-7350-48a7-9786-5f8d041822dd'
WHERE id = '15479163-21e8-4aa2-be08-8d96b9c8d429';

UPDATE public.repertoire_ideas
SET status = 'passed',
    notes = COALESCE(notes, '') || CASE
      WHEN COALESCE(notes, '') = '' THEN ''
      ELSE ' '
    END || 'Archived 9 Dec 2026: duplicated by the public ballot entry.'
WHERE id = '73e99f6a-7350-48a7-9786-5f8d041822dd'
  AND status <> 'passed';

-- Pair B: A Million Dreams
-- Keep song_suggestions 21ef6658, archive repertoire_ideas 733d3c30.
UPDATE public.song_suggestions
SET reason = 'Cinematic build and big group payoff; arrangement exists in the library (Kerrie Anne Greenland key).',
    source_idea_id = '733d3c30-4109-4480-8bad-f59288a13aa4'
WHERE id = '21ef6658-5fd6-4423-8d05-b79906108e37';

UPDATE public.repertoire_ideas
SET status = 'passed',
    notes = COALESCE(notes, '') || CASE
      WHEN COALESCE(notes, '') = '' THEN ''
      ELSE ' '
    END || 'Archived 9 Dec 2026: duplicated by the public ballot entry.'
WHERE id = '733d3c30-4109-4480-8bad-f59288a13aa4'
  AND status <> 'passed';

-- 3. Seed the current shortlist only. Titles, artists and arrangement notes
--    come straight from the existing rows. Nothing else goes on the ballot.

-- A Million Dreams and Somewhere Over the Rainbow: flag the kept suggestions.
UPDATE public.song_suggestions
SET is_on_ballot = true
WHERE title IN ('A Million Dreams', 'Somewhere Over the Rainbow');

-- Over the Rainbow / What a Wonderful World: only exists as an idea, so create
-- its ballot entry from that idea without inventing any detail.
INSERT INTO public.song_suggestions
  (user_id, title, artist, reason, total_votes, is_on_ballot, source_idea_id)
SELECT NULL, ri.title, ri.artist, ri.notes, 0, true, ri.id
FROM public.repertoire_ideas ri
WHERE ri.id = '126650e9-c3c8-4f2f-9f60-2caa4b92fcb6'
  AND NOT EXISTS (
    SELECT 1 FROM public.song_suggestions ss WHERE ss.title = ri.title
  );

-- Promote any existing suggestion with the same title if one was added meanwhile.
UPDATE public.song_suggestions ss
SET is_on_ballot = true,
    source_idea_id = '126650e9-c3c8-4f2f-9f60-2caa4b92fcb6'
WHERE ss.title = 'Over the Rainbow / What a Wonderful World'
  AND ss.source_idea_id IS NULL;
