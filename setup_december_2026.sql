-- ============================================================================
-- DECEMBER '26 — expenses + details
-- ----------------------------------------------------------------------------
-- Event: DECEMBER '26 — Saturday 5 December 2026
-- id:    46e9b466-c961-4f04-baf1-d113fa37246e   (already exists)
--
-- Idempotent: safe to run more than once.
--   * expenses are only inserted when that description is not already present
--   * location / main_song are only filled when currently NULL (never overwrites)
--
-- Run in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
--   STATUS (29 Nov 2026): the December event has 6 expense lines. The printing
--   line has been corrected to the ACTUAL 15-copy run from Officeworks order
--   1834033615 (placed 28 Nov, collect Tue 1 Dec Richmond), $47.10, not the
--   original 10-copy estimate of $31.40. Sheet Music ($42.50) is the Musicnotes
--   licence for 10 prints; the bound score count is 15. The Marketing line has
--   been updated to the actual Meta receipt 29785542597798304-29859686103717287
--   (19–23 Nov boost, USD 30.58 billed), replacing the A$47 estimate. Live DB
--   updated 29 Nov to match. Final expected: 6 lines, total $240.45.
-- ============================================================================

-- 1) Fill in the two details that are still blank (no-op if already set).
UPDATE public.events
SET location  = COALESCE(location,  'Armadale Baptist Church'),
    main_song = COALESCE(main_song, 'Somewhere Only We Know (Keane) – SATB, arr. Ed Lojeski (Glee)'),
    updated_at = now()
WHERE id = '46e9b466-c961-4f04-baf1-d113fa37246e';

-- 2) Add the budget lines, skipping any that already exist.
INSERT INTO public.event_expenses (event_id, description, amount, category)
SELECT
  '46e9b466-c961-4f04-baf1-d113fa37246e'::uuid,
  x.description,
  x.amount,
  x.category
FROM (VALUES
  ('Auditorium, 3 hrs at $32', 96.00::numeric, 'Venue'),
  -- Sheet music: Musicnotes order 8YFF5C (27 Oct) was 10 licensed prints at USD 2.99 each
  -- (AUD 42.50 in the original budget). The final bound score run is the Officeworks
  -- order 1834033615 (28 Nov, collection Tue 1 Dec at Richmond): 15 A3 B&W two-sided
  -- booklets, machine bound, AUD 47.10. Treat 15 as the actual printed count.
  ('Musicnotes SATB MN0117040, 10 prints at $4.25', 42.50::numeric, 'Sheet Music'),
  ('Musicnotes PDF',  4.27::numeric, 'Music'),
  ('Officeworks A3 B&W 2-side booklets, 15 at $3.14 (order 1834033615)', 47.10::numeric, 'Printing'),
  -- Marketing: actual Meta receipt 29785542597798304-29859686103717287 (19–23 Nov,
  -- campaign "Post: \"One morning. One song. Four-part harmony. 🎶\""), USD 30.58 billed
  -- ($27.80 + 10% GST $2.78), paid via PayPal daniele.buatti@gmail.com. Replaces the
  -- earlier A$47 estimate.
  ('Facebook boost (early-bird, 19–23 Nov, Meta receipt 29785542597798304-29859686103717287, USD 30.58 billed)', 30.58::numeric, 'Marketing'),
  ('Refreshments',   20.00::numeric, 'Refreshments')
) AS x(description, amount, category)
WHERE NOT EXISTS (
  SELECT 1
  FROM public.event_expenses e
  WHERE e.event_id = '46e9b466-c961-4f04-baf1-d113fa37246e'::uuid
    AND e.description = x.description
);

-- 3) Verify.
SELECT description, category, amount
FROM public.event_expenses
WHERE event_id = '46e9b466-c961-4f04-baf1-d113fa37246e'
ORDER BY category, description;

SELECT
  count(*)                       AS line_items,
  sum(amount)                    AS total_cost,
  round(sum(amount) * 1.10, 2)   AS with_10pct_contingency
FROM public.event_expenses
WHERE event_id = '46e9b466-c961-4f04-baf1-d113fa37246e';
