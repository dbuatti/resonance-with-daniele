# Project Notes — Resonance with Daniele

## Session Planning

- **Template**: `docs/session-template.md` — copy this for each new session
- **Catalogue**: `docs/session-catalogue.md` — running log of every session
- **Email templates**: `emails/README.md` + `emails/master-template.html`
- **Promo drafts**: `~/Projects/daniele buatti/drafts/choir-*.md`
- **Instagram post generator**: Instagram tab in the admin workbench per event (`src/components/admin/InstagramPostGenerator.tsx`). Uses the transparent Resonance lockup (`public/logo-lockup-dark.png`, Playfair Display plus Poppins as in the Canva design; white version in `public/logo-lockup-white.png`) on the clean cloud artwork (`public/texture-bg.png`). Pulls song, date, time, venue and Humanitix link from the event, exports square (1080 by 1080), portrait (1080 by 1350), story (1080 by 1920), banner (1920 by 900) or A6 flyer (1240 by 1748) PNG in a Song post, Song reveal, minimal Announcement or Logo only layout, plus a caption draft to match. Booking link and footer line are hidden by default and only print when opted in or typed. The panel carries the posting sequence guide (step dates worked out from the event date) with per-session tick-off tracking. Layouts use the dark ink and spaced capitals from Daniele's Canva posters. Reveal and Announcement carry an editable early-bird placeholder bottom line. A sequence poster showing the posting order lives at `public/post-sequence-poster.png`. All text is editable, missing fields are flagged (export still allowed) and never invented. Draft only, Daniele posts manually.

## Resonance Pop-Up Choir: Somewhere Only We Know (Dec 5, 2026)

**Event Details**
- **Date**: Saturday 5 December 2026, 10am–1pm (AEDT)
- **Venue**: Armadale Baptist Church (Auditorium), 88 Kooyong Rd, Armadale VIC 3143
- **Format**: Learn Keane's "Somewhere Only We Know" in 4-part SATB harmony in one morning
- **Tickets**: From $30 on Humanitix
- **Leader**: Daniele Buatti (music director, pianist, voice coach, 12+ years music theatre incl. Wicked, The Bodyguard)
- **Audience**: All ages, no experience needed, no music reading required, inclusive LGBTQIA+ space

**Key FAQ Answers**
- No music reading required — printed sheet music provided, taught by ear at piano
- No choir experience needed — most attendees haven't sung in a choir before
- Part assignment done at start based on comfortable range; can swap during session
- No preparation needed (listening to song beforehand helps but not required)
- Bring water bottle, comfortable clothes, pencil (spares provided)
- 3 hours with a break; doors open 15 min early
- All ages welcome; under-16s with adult; Duo/Pair ticket available
- Refunds up to 7 days before; after that, transfer to a friend

---

## One Ticket Inquiry (Received Dec 3, 2026)

**From**: Bree <bree@oneticket.com.au>
**Proposal**: List Resonance events on One Ticket (new Australian events startup) for free, with button linking to Humanitix tickets
**Terms**: Nothing changes on Humanitix; can remove anytime
**Action needed**: Reply YES or approve listing via provided link

---

## Email Workflow Rules (Non-negotiable)

- **Draft only** — nothing sent without Daniele's explicit approval
- **No em dashes**, ever (including subject lines and briefs)
- **Kit** = general list
- **Piano by Heart past-attendee early access** = Gmail BCC from info@danielebuatti.com
- **Do not mix** Kit and Gmail lists
- **Humanitix email campaigns** = service messages only, never marketing
- **Voice rules**: Australian English, approval gate, no em dashes (see `~/Projects/comms/docs/voice.md`)

---

## Canonical Kit Template

- **Template name**: "DANIELE BAUTTI HTML"
- **Template ID**: 5122471
- **Kit URL**: https://app.kit.com/account/email_layout_templates/5122471/edit
- **Local mirror**: `emails/master-template.html` (offline mirror for editing/preview/version control; Kit is canonical)

---

## Brand Tokens (from Kit template)

| Token | Value | Use |
|-------|-------|-----|
| Font | Outfit (300/400/600/700) | everything |
| Navy | `#00022D` | text, buttons |
| Brand pink | `#DB4CA3` | bars, rules, large accents |
| Link pink | `#B43C86` | small text + links (contrast) |
| Muted text | `#5A5C73` | secondary copy |
| Pink wash | `#FBF0F7` | featured card background |
| Page background | `#F6F4F8` | outer background |

---

## Standing Footer Links

- Voice & piano coaching — https://cal.com/danielebuatti/voice-and-piano-coaching-60
- Custom backing tracks — https://pianobackings.danielebuatti.com/form-page
- Live piano for your event — https://danielebuatti.com
- The Audition Guidebook — https://theauditionguidebook.vercel.app
- Community group — https://www.facebook.com/share/g/172Pdo3b1n/
- Instagram — https://instagram.com/daniele.buatti
- YouTube — https://youtube.com/danielebuatti
- Substack — https://substack.com/@danielebuatti
- Facebook — https://www.facebook.com/danielebuatti

---

## Kit Merge Tags

`{{ first_name }}`, `{{ address }}`, `{{ unsubscribe_url }}`, `{{ subscriber_preferences_url }}`

---

*Last updated: 2026-12-09*