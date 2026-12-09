# Daniele Buatti — Email Templates

## ⭐ Canonical master template (always start here)

**Kit → "DANIELE BAUTTI HTML" template:**
https://app.kit.com/account/email_layout_templates/5122471/edit

This is the single source of truth for every email going forward (Resonance
Choir, Piano by Heart, Piano Backings, coaching, general news). Always edit /
duplicate **this** template in Kit rather than starting a new one.

- Template name in Kit: **DANIELE BAUTTI HTML**
- Template id: **5122471**
- All templates live at: https://app.kit.com/account/email_layout_templates

## Local mirror

`emails/master-template.html` is an offline mirror of that Kit template, kept
for editing, previewing and version control. **The Kit template is canonical** —
if the two ever disagree, Kit wins; copy changes back into Kit.

## Brand tokens (from the live Kit template)

| Token            | Value     | Use                          |
|------------------|-----------|------------------------------|
| Font             | Outfit (300/400/600/700) | everything      |
| Navy             | `#00022D` | text, buttons                |
| Brand pink       | `#DB4CA3` | bars, rules, large accents   |
| Link pink        | `#B43C86` | small text + links (contrast)|
| Muted text       | `#5A5C73` | secondary copy               |
| Pink wash        | `#FBF0F7` | featured card background     |
| Page background  | `#F6F4F8` | outer background             |

## Structure of a send

1. Preheader (hidden preview line)
2. Greeting — `Hi {{ first_name }},`
3. Intro paragraphs
4. **Event cards** — duplicate the "EVENT CARD PATTERN" per thing promoted.
   - `.card--standard` = white with pink edge
   - `.card--feature` = pink wash (for the newest / hero thing)
5. Sign-off
6. "On the music side" booking links (Voice & piano coaching, Custom backing
   tracks, Live piano for your event, The Audition Guidebook, community group)
7. Footer — Instagram / YouTube / Substack / Facebook, `{{ address }}`,
   `{{ unsubscribe_url }}` / `{{ subscriber_preferences_url }}`, © 2026

## Humanitix attendee emails (service messages only)

Humanitix first-name merge tag is `@FirstName` (not Kit's `{{ first_name }}`).
Use it for day-before / logistics reminders to registered participants. Service
messages only, never marketing.

## Kit merge tags used

`{{ first_name }}`, `{{ address }}`, `{{ unsubscribe_url }}`,
`{{ subscriber_preferences_url }}`

## Standing booking links (footer)

- Voice & piano coaching — https://cal.com/danielebuatti/voice-and-piano-coaching-60
- Custom backing tracks — https://pianobackings.danielebuatti.com/form-page
- Live piano for your event — https://danielebuatti.com
- The Audition Guidebook — https://theauditionguidebook.vercel.app
- Community group — https://www.facebook.com/groups/828921456594314/
- Instagram — https://instagram.com/daniele.buatti
- YouTube — https://youtube.com/danielebuatti
- Substack — https://substack.com/@danielebuatti
- Facebook — https://www.facebook.com/danielebuatti