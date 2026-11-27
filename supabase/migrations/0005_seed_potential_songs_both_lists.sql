-- Seed the two potential songs into BOTH repertoire lists:
--   1. Admin Repertoire Studio -> "Next Up" (repertoire_ideas)
--   2. Public /song-suggestions voting list (song_suggestions)
-- Safe to re-run: a row is only inserted when its title is not already present.
-- The Next Up UI reads a `url` column; add it if an older copy of the table lacks it.
ALTER TABLE public.repertoire_ideas
  ADD COLUMN IF NOT EXISTS url TEXT;

-- 1. Admin shortlist
INSERT INTO public.repertoire_ideas (title, artist, notes, status, url)
SELECT v.title, v.artist, v.notes, 'idea', v.url
FROM (VALUES
  (
    'Somewhere Over the Rainbow',
    'The Wizard of Oz (Judy Garland)',
    'Scanned choral score (pages 7-12) — timeless, hopeful singalong with a big group payoff.',
    'https://static1.squarespace.com/static/56097633e4b0d12d957c02e0/t/5a6235e5ec212d70adcd4917/1516385771409/Rainbow+-+7-12.pdf'
  ),
  (
    'A Million Dreams',
    'The Greatest Showman',
    'Potential future session song — cinematic build, big group payoff. Arrangement exists in the library (Kerrie Anne Greenland key).',
    NULL::TEXT
  )
) AS v(title, artist, notes, url)
WHERE NOT EXISTS (
  SELECT 1 FROM public.repertoire_ideas ri WHERE ri.title = v.title
);

-- 2. Public suggestions (anonymous seeds with zero votes; members can vote on them)
INSERT INTO public.song_suggestions (user_id, title, artist, reason, total_votes)
SELECT NULL, v.title, v.artist, v.reason, 0
FROM (VALUES
  (
    'Somewhere Over the Rainbow',
    'The Wizard of Oz (Judy Garland)',
    'Scanned choral score (pages 7-12) available — a hopeful, big group singalong.'
  ),
  (
    'A Million Dreams',
    'The Greatest Showman',
    'Cinematic build and big group payoff; arrangement exists in the library.'
  )
) AS v(title, artist, reason)
WHERE NOT EXISTS (
  SELECT 1 FROM public.song_suggestions ss WHERE ss.title = v.title
);
