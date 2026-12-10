# Choir lists and channels: research and recommendation

Date: 9 Dec 2026. Status: research only. Nothing was sent, imported, merged or deleted during this audit. Overlaps are reported in aggregate only, and no personal email addresses appear in this document.

## The decision Daniele needs to make

Approve one target system before the February 2027 promo launch:

1. Kit is the single system of record for choir marketing email, with proper unsubscribe handling.
2. The website hub stays the member home for practice materials, lesson notes, the song ballot and the survey. It is not a second marketing list, and hub sign in alone is not treated as marketing consent.
3. Humanitix stays service messages only, for ticket holders, forever. Buyers are never copied into marketing just because they bought a ticket.
4. The Facebook Community Hub group is the discussion home and song sounding board, with a same day mirror post when there is news. It is never the only place an important message lives.
5. Personal email from info@danielebuatti.com stays for small personal notes, feedback chases to a handful of people, and Piano by Heart past attendee early access under the standing brand rule. The two are never mixed.

If Daniele approves this direction, the staged steps at the end of this document can be scheduled. If the Kit sync path looks too hard, the fallback is a simple per session CSV cadence into Kit, still with Kit as the one marketing record. Either way, the decision needed now is the target system and the launch rule, not any technical fix.

## How this audit was done

- Live website counts were queried read only from Supabase on 9 Dec 2026. Matching between lists was done on normalised email strings with hashed comparisons in memory, and only aggregate counts were kept.
- The Facebook Community Hub group public preview and the public Humanitix page for Sat 6 Feb 2027 were viewed on 9 Dec 2026.
- Domain DNS records for danielebuatti.com were checked through a public DNS resolver on 9 Dec 2026.
- Kit and Instagram counts come from comms docs verified on 21 Nov 2026, because live checks need signed in access that was not used in this research chat. Every such number is labelled with its date.
- Code and docs in this project were read directly: order import, email modals, people hub, login page, interest form, song ballot page, Kit sync functions, migrations, session template and session catalogue.

Counts moved during 9 Dec. The brief for this research recorded 87 order rows, 56 distinct buyer emails and about 192 Facebook group members that morning. The live audit later the same day found 91 order rows, 58 distinct buyer emails and 193 group members. Both sets are recorded here with their times, and neither is treated as an error.

## Numbers at a glance

| List or channel | Size | As at | Source |
|---|---|---|---|
| Website profiles (hub members) | 47 rows, 47 distinct emails | 9 Dec 2026 | Live Supabase query |
| Event orders copied into the website | 91 rows, 58 distinct buyer emails, 6 events with orders | 9 Dec 2026 | Live Supabase query |
| Interest form submissions | 28 rows, 28 distinct emails | 9 Dec 2026 | Live Supabase query |
| Profiles, buyers and interest combined | 94 distinct emails | 9 Dec 2026 | Live hashed matching |
| Song suggestions and votes | 17 suggestions, 2 vote rows by 2 voters, 3 songs on ballot | 9 Dec 2026 | Live Supabase query |
| Session feedback rows | 16 rows from 5 distinct signed in users | 9 Dec 2026 | Live Supabase query |
| Kit general list | About 144 subscribers | 21 Nov 2026 | Comms docs, not rechecked live |
| Humanitix host followers | 17 followers for Daniele Buatti host | 9 Dec 2026 | Public event page |
| Facebook Community Hub group | 193 members, private group, 3 posts in the last month, no new members in the last week | 9 Dec 2026 | Public group preview |
| Instagram @daniele.buatti | 2,679 followers | 21 Nov 2026 | Comms docs, not rechecked live |
| Instagram @resonance.choir.melb | 114 followers | 21 Nov 2026 | Comms docs, not rechecked live |
| Heartbeats WhatsApp group | Member count not found in docs checked | Not checked | Posts are made by hand |

## Audit by list and channel

### Humanitix buyers and host followers

Buyers purchase per event on Humanitix. The website copy of those buyers exists only after Daniele exports the Humanitix order report for an event and imports the file in the admin Attendees tab. The import parses the CSV, then upserts rows matched on order_id, so reimporting updates orders instead of duplicating them. The live website copy holds 91 order rows across 6 events, with order dates from 22 Sep 2025 to 4 Dec 2026. Status mix in the copied rows is Paid 83, Free 7 and Refunded 1. Seventeen distinct buyer emails have bought more than once, and the most orders under one buyer email is seven.

Consent position is clear in standing rules and should stay that way. A ticket purchase is a service relationship for that event, not marketing consent. Humanitix email campaigns are for service messages only, never marketing. The 5 Dec session used two service emails to ticket holders, a pre session note and a day before logistics note, both recorded in the session catalogue.

Host followers are a separate, small platform list. The public February 2027 event page shows 17 followers for the Daniele Buatti host. Followers get Humanitix alerts for new events. That list lives inside Humanitix, is not copied to the website, and is not a Kit subscription.

Weak spots: buyers are invisible in the website until a manual import happens, and no Humanitix to website automation was found in this project code. One refunded row also sits in the copied orders, which matters when attendee email lists are built without a status filter.

### Website profiles and the member hub, 47 people

People become profiles by signing in with Google. The login page offers Google sign in only, and copy on that page says Google sign in instantly creates a member account. A database trigger then creates the profile row from the signed in account. The hub itself is a member home: session practice materials grouped by voice part, lesson notes, past sessions, and a booking link. It does not send marketing email by itself.

The survey lives on the profile and is optional. Completion is sparse across the 47 profiles: how did you hear answered by 8 people, attended a session answered by 10 people with 37 blank, voice type filled for 19, motivation filled for 10, singing experience filled for 10, session frequency filled for 9. Any planning based on survey answers is therefore planning based on a small, keen minority.

Consent position needs care. The live profiles table holds survey fields, voice type and contact details, but no marketing opt in field, consent timestamp or unsubscribe flag was found in the live columns. Creating a hub account gives access to member materials. Treating every profile as email marketing consent would be an assumption, and the recommended target system in this document avoids that assumption with an explicit opt in choice.

Weak spot: Google only sign in is a gate. Buyers who never sign in stay out of the hub, which is why matching in admin shows a Member badge only where an order email matches a profile email.

### Interest form submissions, 28 people

The landing page form, headed as a way to stay up to date on the choir, collects first name, last name and email as required fields, plus an optional mobile. Submissions insert into interest_submissions with a unique email rule, and the thank you copy promises updates on upcoming sessions, events and news. The 28 live submissions run from 22 Sep 2025 to 29 Aug 2026, with no later submissions in the live data.

This is an updates request in plain words, but no separate consent wording, source field or unsubscribe path is stored with the row. Removing a lead happens only when Daniele deletes it in admin. If these emails are pushed to Kit, the Kit unsubscribe and preference links would then apply, and the form wording should say so clearly before that happens.

### Event orders inside the website

The admin imports described above are the only entry path found for orders. Once copied, orders power the Attendees tab, attendance counts in the People hub, the ticket segment in the global broadcast modal, and the feedback chase list.

Two code level notes came out of reading those modals. First, attendee and broadcast email lists are built from all copied order emails for the scope, with no status filter read in the code, so a refunded buyer could be included in a BCC list if one exists in that scope. Second, the feedback modal works by taking attendee emails for an event and subtracting emails of people who already submitted feedback through their profiles. That subtraction can only recognise feedback from signed in hub members. With 31 of 58 buyers not holding profiles, the chase list logic is partly blind, which helps explain why feedback shows 16 rows from only 5 distinct signed in users.

### Song voting in the hub

The ballot page presents three songs Daniele is weighing up, invites a vote, and states plainly that Daniele makes the final call. A suggest a song dialog feeds ideas into the wider list. Live data shows 17 suggestions, 3 on the ballot, 2 vote rows from 2 voters, and only 1 suggestion has any votes at all. Voting rows require a signed in user, so the ballot is a members only mechanism by design.

In other words, the idea bank is healthy as a list of possibilities, while recorded participation is currently tiny. A Facebook group poll reaches a larger room but lives outside Supabase and cannot be merged with hub votes without manual counting. The recommendation below keeps the hub ballot as the recorded vote and treats any group poll as conversation.

### Kit, the general list

Kit is described across comms docs as the general list, about 144 subscribers as at 21 Nov 2026, sending from info@danielebuatti.com with the canonical template id 5122471. Kit handles unsubscribe and subscriber preferences through its standard footer links. That consent machinery is the strongest reason Kit suits the marketing record role.

Live Kit details could not be checked in this chat. Subscriber count today, tags, segments, forms, the lead magnet and automations, open and click behaviour, and overlap with website lists all need signed in Kit access or an API key. Two open actionables sit in exactly this area: regenerate the Kit API key, and build the Kit lead magnet automation and tips sequence. So this audit uses the dated docs figure and says plainly that overlap between Kit subscribers and the 94 person website universe is unknown.

Code for keeping Kit in step already exists in this project, in two forms. The People hub has a Sync to Kit button that runs the sync-to-kit edge function. That function reads profiles and interest submissions, dedupes by email, creates or finds a choir tag in Kit, then creates or updates each subscriber and applies the tag. A second edge function, auto-kit-sync, is designed to receive one profile record at a time from a database trigger and do the same for that person. The trigger SQL template still contains placeholder project and key values, and the deploy note also uses a placeholder project ref. Whether either function is deployed and working could not be verified on 9 Dec, because the connected Supabase tool cannot access this project and running a sync would write to Kit outside the read only scope of this research.

One audit flag matters more than the engineering. Both sync functions push profiles and interest submissions into Kit with no consent flag check in the code read. Before any sync run is approved, people should enter Kit because they opted in to email updates, not merely because they signed in to the hub or once filled an interest form with different wording. A small opt in field and clear form wording fix that cleanly at this scale.

### Personal email from info@danielebuatti.com

Personal sending has two established jobs. In the website admin, the global broadcast modal builds BCC lists from profiles, interest submissions and ticket buyers, with a sample message body Daniele can copy into a mail app. The feedback modal builds a BCC list of attendees who have not yet responded, with subject suggestions and a sample body. Separately, Piano by Heart past attendee early access goes by Gmail BCC from this address, sourced from the Humanitix attendee export, under a standing rule that the two lists are never mixed.

BCC hides recipient addresses from each other, and for a handful of people with a real relationship, a short personal note is warm and appropriate. Limits are structural: there is no unsubscribe link, no suppression list, and no consent record in the website code read. A person can only be removed from future BCC sends if Daniele remembers to exclude them. Repeat broadcasts to whole lists by BCC also put a personal mailbox reputation at risk, especially while the domain records discussed below are incomplete for direct sending.

One small copy fault was spotted in the broadcast modal sample body: the sample sign off uses an em dash character. Voice rules forbid that character everywhere, so that sample text should be tidied before reuse under any future system.

### Facebook Community Hub group, treated as a first class channel

Identity and live size: Resonance with Daniele runs a private Facebook group, Resonance ~ Community Hub, created on 25 Nov 2025 according to the public preview. On 9 Dec 2026 the public preview showed 193 members, no posts today, 3 posts in the last month, and no new members in the last week. Only members can see who is in the group and what members post. The session catalogue records 192 members earlier, consistent with slow steady growth.

Reach inside the group versus guaranteed inbox delivery. A group post is seen by members who open Facebook and whose feed surfaces the post. There is no per person delivery guarantee and no email style open record for the admin in this check. By contrast, a Kit email is delivered to a subscriber inbox, and Kit reports delivery, opens, clicks and unsubscribes for each send. The recent activity line, 3 posts in the last month, also suggests the group is quiet between pushes rather than a daily room. None of that makes the group weak. It makes it a poor sole carrier for time critical facts, and a good place for visible warmth.

Engagement quality. The catalogue records concrete group moments for the 5 Dec session: an early bird reminder post, a day before see you tomorrow post, a group anniversary post on 25 Nov, and an August post sharing a video link that drew comments of interest from two members. Comments and reactions inside a private group of singers carry social proof that an email cannot show, because other members can see who is keen. The Facebook event page for the session was public and linked to Humanitix, which gives non members a booking path.

A correction on polls is needed. The June poll already in Supabase, referred to as evidence in the brief for this research, no longer exists as live data. The repo holds a setup file creating june_poll_responses, but migration 0002 deliberately drops that table and its admin note as a dead feature, the old admin route now redirects to the admin home, and the live API returned not found for the table on 9 Dec. So no June poll response count can be quoted from Supabase now. Native Facebook group polls are a different thing entirely: they live inside Facebook, are not stored in Supabase, and any result worth keeping should be saved as a screenshot or short note in project docs at the time.

Capture and loss. Joining requires a Facebook account and joining a private group, which means a request flow Daniele controls. Leaving is just as simple for the member, and from that moment the person is out of reach through the group. Facebook provides no member email export, and no group membership capture was found in Supabase. The admin FacebookGroupTracker component tracks checklist tasks for posting in other community groups, such as local noticeboards. It does not record Community Hub membership. At present, group warmth is not converted into an owned contact path unless a post explicitly invites people to subscribe to email or join the hub, and that invitation habit is the main improvement recommended below.

Overlap with buyers and hub members. This cannot be computed honestly. The website lists are email based, Facebook identities are profile based, and there is no consented matching key between them. The group at 193 members is larger than the 94 distinct emails in the combined website lists and larger than the dated Kit figure of about 144, so the group very likely includes core regulars who are also buyers and subscribers, plus people known only through Facebook. Any precise overlap number would be invented, so this document reports the overlap as unknown.

Moderation and posting effort. Daniele posts by hand, and session promo packs already include separate drafts for the Community Hub and for external community groups. A private group lowers spam exposure compared with a public page, but join requests, comments and the occasional off topic post still need human attention. The effort is real but modest at this size, and it buys conversation rather than one way delivery.

Platform risk. If the group, the Facebook pages or Daniele Facebook account were lost, restricted or taken over, reach through that channel would go with it, with no export path to fall back on. Comment history and poll results stored only inside Facebook would also be stranded. Email lists held in Kit, and member records held in the website with proper consent flags, are portable in a way a Facebook audience is not. This single point settles the hierarchy: owned email carries must land news, Facebook carries conversation.

Head to head summary:

| Question | Facebook Community Hub group | Kit email | Website hub lists by manual BCC | Humanitix buyers |
|---|---|---|---|---|
| Who owns the contact | Meta. No email export. | Daniele, in Kit. Exportable. | Daniele, in Supabase and sent from Gmail. | Humanitix holds purchase record. Service use only. |
| Delivery certainty | Feed dependent. No per person guarantee. | Delivered to inbox. Measurable. | Delivered to inbox, but personal mailbox limits apply. | Service email to ticket holders for that event. |
| Consent and leaving | Join request to enter. Leaving removes reach silently. | Subscribe forms, unsubscribe and preference links handled by Kit. | No built in unsubscribe or opt in flag found. | Purchase is not marketing consent. |
| Engagement signal | Comments, reactions, polls, visible keenness. | Opens and clicks, rarely conversation. | Replies land in one inbox. Warm at tiny scale. | Booking behaviour only. |
| Effort per send | Post by hand, moderate comments. | Draft once in canonical template, send to segment. | Copy lists, paste into mail app, send BCC by hand. | Compose service message in Humanitix campaigns. |
| Best job | Discussion, sounding board, friendly reminders, event interest. | Announcements and reminders that must land, with opt out respected. | Tiny personal notes and feedback chases. Piano by Heart early access under separate rule. | Confirmations and day before logistics. |

Exact role recommended for the group: discussion home and song sounding board, plus a same day mirror post for every announcement, plus friendly reminder posts near early bird close and the day before. What must never rely on the group alone: booking opening notice, early bird and ticket deadlines, any change to date, time, venue or program, day before logistics, refund or transfer instructions, and feedback collection. Every important group post should carry the booking link and a plain invitation to also subscribe for email updates, so group warmth has a path into an owned list.

### Facebook page and event, Instagram, WhatsApp Heartbeats

The Facebook pages for Daniele and for Resonance Choir are public discovery surfaces. The session catalogue records a public Facebook event linked to Humanitix for the 5 Dec session. Follower counts for the pages were not checked live in this chat.

Instagram runs on two relevant accounts under a standing rule: post on @daniele.buatti by default, invite @resonance.choir.melb as collaborator for choir content, and never tag both Resonance accounts on one post. Dated docs counts from 21 Nov 2026 are 2,679 followers for @daniele.buatti and 114 for @resonance.choir.melb. Live counts were not rechecked, because they need signed in apps.

Heartbeats is a WhatsApp group for upcoming gigs and events. Comms docs describe short plain text posts in a casual voice, posted by Daniele by hand, mirrored in Beeper. No member count was found in the docs checked, and read behaviour cannot be measured from outside. Its natural job is a final friendly nudge to people already close, never the sole carrier of logistics.

## Overlap results for the website lists, aggregates only

| Overlap cell | Distinct emails |
|---|---|
| Profiles only | 17 |
| Buyers only | 26 |
| Interest only | 16 |
| Profiles and buyers, not interest | 23 |
| Profiles and interest, not buyers | 3 |
| Buyers and interest, not profiles | 5 |
| All three | 4 |
| Combined distinct total | 94 |

Reading the pairwise overlaps: 27 of 47 profiles have bought in copied orders, so 20 profiles have not. Thirty one of 58 buyers are not profiles, so the hub currently misses about half of buyers. Only 7 of 28 interest submissions match a profile, and only 9 match a buyer, so the interest list mostly holds people outside the other two lists.

Implication: no single website list is the audience. Each list entered through a different door, Google sign in, ticket checkout, or landing page form, and each door captured a partly different room. Add a Kit list of about 144 from November docs, with unknown overlap, plus 17 Humanitix host followers, plus a 193 member Facebook group with unknown overlap, and the true known audience is certainly larger than any one number in this document. Planning a launch around any single list would miss people who can only be reached through another door. The fix is not to merge everyone by force. The fix is one owned marketing record in Kit, fed only by genuine email opt ins from every door, with the other channels pointing people toward that opt in.

## Deliverability basics for danielebuatti.com

Records were checked through public DNS on 9 Dec 2026. Findings, in plain terms:

| Check | Result on 9 Dec 2026 | Meaning |
|---|---|---|
| Mailbox host, MX records | Google Workspace mail hosts present for the domain. | info@ mailboxes receive mail through Google, as expected. |
| SPF at domain root | No v=spf1 TXT record at the root. Root TXT holds two google-site-verification values only. | Direct sending as info@ from Google Workspace usually publishes an SPF include for Google. None was found at the root. |
| Google DKIM selector | No answer at the default google._domainkey host for TXT, CNAME or A queries. | Either Google DKIM signing is off, or a custom selector name was chosen in Google Admin. That setting needs eyes in Google Admin. |
| DMARC record | Present at _dmarc, value v=DMARC1 with p=none. No reporting address was visible in the returned record. | Monitoring only. Nothing is enforced yet, and failures would not be reported to Daniele from this record as it stands. |
| Kit SPF CNAME, ckespa host | Present, pointing to a Kit SPF host. | Kit sending domain DNS exists for SPF. |
| Kit DKIM CNAME, cka._domainkey host | Present, pointing to a Kit DKIM host that resolves through SendGrid signing. | Kit DKIM signing DNS exists. |
| Guessed second Kit DKIM host, ckb._domainkey | No such host. NXDOMAIN response. | Kit account specific values live in Kit settings. Confirm inside Kit that the sending domain shows verified with nothing outstanding, rather than relying on guessed host names. |

Kit guidance summarised honestly. Kit help pages say a verified sending domain lets Kit sign with Daniele domain, so mail passes SPF, DKIM and DMARC checks at inbox providers, while unverified sending is signed with the Kit domain behind the scenes. Third party setup guides note that Kit uses its own return path, so SPF alignment can look misaligned while DKIM alignment carries DMARC compliance. The DNS evidence here is consistent with Kit records being in place. What could not be seen from outside is the verified status screen inside Kit, any open and click rates, and whether a second DKIM record is outstanding for this account.

Bottom line: bulk marketing belongs in Kit, where the DNS foundations look present, subject to confirming the verified screen. Direct bulk sending from the Gmail mailbox would be unwise until root SPF and Google DKIM are sorted. DMARC should stay at p=none while senders are checked, then move to quarantine and later reject, with aggregate reports going to a mailbox Daniele actually reads.

## One person journey today, and every manual step

Follow one typical singer through the current system:

1. Discovery happens outside any list: a Facebook post, an Instagram story, a flyer, or a friend. The survey asks how people heard, but only 8 of 47 profiles answered, so this step is mostly invisible in data.
2. They buy a ticket on Humanitix. Humanitix sends the purchase confirmation. They may also tap follow on the host page, joining a tiny list of 17 that lives only inside Humanitix.
3. Daniele exports the Humanitix order report after sales activity and imports the CSV into the website Attendees tab for that event. Until that manual step happens, the buyer does not exist in the website, cannot be counted in People hub attendance, and cannot be found by the feedback modal.
4. Joining the hub is a separate choice. They must sign in with Google on the login page. Buyers who skip this never become profiles. In current data that is 31 of the 58 distinct buyers.
5. The survey is a further optional step inside the hub, with low completion as shown above.
6. Subscribing to Kit is yet another separate step through a Kit form or link. Nothing in this chat proves a buyer or profile automatically becomes a Kit subscriber today. Code exists for a manual Sync to Kit button and for automatic per profile sync, but live status is unverified and neither path checks a consent flag.
7. Joining the Facebook Community Hub group is a fifth separate step through Facebook, with no email captured. Kit email footers invite readers to the group. No matching invitation habit from group posts back to email signup was found in the docs read.
8. Voting on songs happens only in the hub ballot after sign in. Two votes have ever been recorded. A Facebook poll on the same question would be a separate, unrecorded conversation.
9. Day before logistics reach ticket holders only because Daniele sends a Humanitix service email for that event. A group post the day before, which the catalogue records for December, reaches only members who see it.

Silo summary: buyer, hub profile, interest lead, Kit subscriber and Facebook group member are five separate memberships with five separate join actions and no single record linking them. At 20 to 30 people per session, the pain is not volume. The pain is Daniele doing manual joins, imports and list building by memory, and important news depending on which door each person happened to use.

## Recommendation: target system

### Primary recommendation

1. Kit is the single system of record for choir marketing email. Announcements, reminders and last places messages go to the Kit general list, segmented or tagged for choir where useful. The choir tag already used by the sync code is the natural segment marker. Kit unsubscribe and preference handling then does the consent work properly.
2. The website hub is the member home, not a marketing list. Practice materials, lesson notes, past sessions, the ballot and the survey live there. Add an explicit email updates opt in choice at hub sign in or in the survey, default off, stored with a timestamp. Only opted in profiles may sync to Kit.
3. Humanitix stays service only. Confirmations, pre session notes and day before logistics go to ticket holders for that event. Purchase never creates marketing consent. Service emails may warmly point ticket holders to the hub and newsletter signup, as the December pre session email already pointed to the online hub, but the opt in itself happens on Kit or hub forms.
4. The Facebook Community Hub group is discussion home and sounding board. Mirror every announcement there the same day, run song polls there as conversation, post friendly reminders, and build event interest. Carry the booking link and an email signup invitation in important posts. Never let must land news exist only in the group.
5. Personal email from info@danielebuatti.com is for small personal contact: 10 People Rule outreach, feedback chases to a handful of non respondents, and Piano by Heart past attendee early access under its separate standing rule. It is not the broadcast engine for whole lists once Kit sync is working.

### Sync path, sized for 20 to 30 people per session

Primary path: regenerate the Kit API key and store it as the Supabase secret the existing sync-to-kit function expects. Add the hub opt in field first. Then choose one sync mechanism, automatic per new opt in using the auto-kit-sync design, or the manual Sync to Kit button in the People hub run by Daniele before each launch. Automatic is nicer, but at this scale a manual run per session, checked by eye, is honestly sufficient and safer while the path is new. Either way: dedupe by email, apply the choir tag, never push buyers merely for buying, and record each run count in the session catalogue.

Fallback path: if API sync stays blocked, run a scheduled CSV cadence once per session. Export opted in profiles and consenting interest leads from the website, clean duplicates against the existing Kit list in Kit import while reviewing the count first, import with the choir tag and a dated source note, then keep the export file dated in this project. Humanitix order exports continue to feed the website admin for service purposes only, and feedback chases stay as tiny Gmail BCC sends. The fallback still ends with one marketing record in Kit, minus the engineering risk.

## Launch rule for each session

| Moment | Primary channel | Also | Never rely on this alone |
|---|---|---|---|
| Announcement, booking open and song reveal | Kit email to the general list, choir segment where useful | Same day Facebook Community Hub mirror post, Facebook page and event, Instagram post on the main account with choir collaborator invite, Instagram story save the date post on announcement day (February touchpoint done 9 Dec 2026 alongside the group poll and hub ballot), flyers | Facebook group alone. Humanitix marketing email. |
| Reminder, early bird close or last places, about 2 to 3 days before | Kit reminder email | Community Hub reminder post, stories set two, Heartbeats WhatsApp note 1 to 2 days before, personal 10 People outreach by hand | A single social post with no email behind it. |
| Day before service email | Humanitix service email to ticket holders only, with arrival, parking, what to bring and hub link | Community Hub see you tomorrow post as warmth only | Facebook, Instagram or WhatsApp for logistics. |
| Song voting | Hub ballot is the recorded vote for members. Kit announcement links to the ballot. | Community Hub poll as sounding board conversation, results noted by hand in project docs | Treating group poll clicks as the official count, or storing poll results only inside Facebook. |
| After the session | Thank you with feedback link by tiny Gmail BCC to attendees who have not responded, plus invitations to join hub and email list | A warm thanks post in the group, plus photo or video notes where permissions allow | A feedback form that only signed in buyers can reach, treated as the voice of everyone who came. |

## Staged next steps, none taken yet

Stage 0, decide: Daniele approves or amends the target system and launch rule above. This closes the loop on the open actionable to review this research and decide the target email system.

Stage 1, foundations before February promo: open Kit Settings, Email, and confirm the verified sending domain status for danielebuatti.com, clearing any outstanding record Kit shows. Regenerate the Kit API key per the open actionable and store it as a secret, never in this repo. In Google Admin and DNS, publish root SPF for Google Workspace sending, turn on DKIM signing and publish the selector record Google provides, and set a DMARC reporting address Daniele reads while keeping p=none until reports look clean.

Stage 2, consent and sync test: add the hub email opt in field with clear wording, align interest form wording with whatever happens to submissions, tidy the broadcast modal sample copy to voice rules, and decide automatic versus manual sync. Test one approved sync run, verify the choir tag count in Kit by eye, and only then treat Kit as fed from the website. Building the lead magnet automation is a later, separate step under its own actionable.

Stage 3, first full run at the February 2027 session: import Humanitix orders after the sales check, reconcile the four counts, profiles with opt in, buyers for service, interest leads, and Kit choir tag. Send strictly by the launch rule. Save screenshots or short notes for any Facebook poll. Update the session template promo checklist so each channel row names its owner channel from the table above.

Stage 4, group habits: pin a living welcome post in the Community Hub with the next session, the booking link, the email signup link and the hub link. At each session, use one QR card with two clearly separate optional invitations: join the Facebook group, and opt in for email updates. Warmth and owned contact then grow together without pressure.

Stage 5, review after February: compare counts moved, Kit tag size, hub ballot participation, Facebook group activity line, and DMARC aggregate reports. Move DMARC toward quarantine only when legitimate senders are clean. Adjust cadence from evidence, not habit.

## What could not be checked on 9 Dec 2026

- Kit live subscriber count, tags, segments, forms, lead magnet and automations, verified sending domain screen, delivery statistics, and overlap with website lists. Reason: signed in Kit access and a working API key are needed, and key regeneration is an open actionable. The dated figure of about 144 subscribers from 21 Nov 2026 is used and labelled.
- Facebook group member overlap with buyers, profiles and Kit subscribers. Reason: Facebook does not provide member emails, and no consented matching key exists. Live member count and the recent activity line did check through the public preview.
- June poll response counts. Reason: the poll table was dropped by migration 0002, the live API returns not found, and the old admin route redirects. The setup SQL in the repo root describes a retired feature.
- Humanitix campaign statistics and the follower email list. Reason: host dashboard sign in needed. The public follower count of 17 did check.
- Instagram and Facebook page live follower counts, and WhatsApp Heartbeats member count or read behaviour. Reason: signed in apps needed. Dated docs counts are labelled where used.
- Gmail send volumes and reply rates. Reason: mailbox history was out of scope for this privacy first research. DNS and sender setup were checked instead.
- Whether the sync-to-kit and auto-kit-sync edge functions are deployed and live. Reason: the connected Supabase tool cannot access project xefifvztgeiuvzibiltj, and invoking a sync would write to Kit outside the read only scope agreed for this chat.
- Whether Kit expects a second DKIM record for this account. Reason: the exact record values live in Kit settings. DNS checks confirmed the ckespa SPF CNAME and the cka._domainkey DKIM CNAME are present, while a guessed ckb._domainkey host does not exist.

## Appendix, source map

- Website counts and overlaps: live Supabase queries on 9 Dec 2026, aggregates only.
- Order import behaviour: src/components/admin/EventOrderList.tsx, upsert matched on order_id. Broadcast segments: src/components/admin/EmailMembersModal.tsx. Feedback chase logic: src/components/admin/FeedbackEmailModal.tsx.
- Hub entry and survey: src/pages/Login.tsx plus database trigger in full_schema_setup.sql, and src/components/profile/SurveyForm.tsx.
- Interest capture: src/components/landing/InterestFormSection.tsx. People management and Sync to Kit button: src/pages/AdminPeopleHub.tsx, src/utils/kit.ts, supabase/functions/sync-to-kit/index.ts and supabase/functions/auto-kit-sync/index.ts. Trigger template with placeholders: setup_webhook.sql.
- Ballot: src/pages/SongSuggestionsPage.tsx with live song_suggestions and user_song_votes counts.
- June poll retirement: supabase/migrations/0002_drop_dead_admin_features.sql, plus live API not found result.
- Facebook group tracker scope, external groups checklist: src/components/admin/FacebookGroupTracker.tsx.
- Sent service emails and group posts for December: docs/session-catalogue.md. Standing channel rules and dated counts: comms docs and inventory verified 21 Nov 2026. Canonical Kit template: emails/README.md, template id 5122471.
- DNS: public resolver answers for MX, root TXT, _dmarc TXT, google._domainkey, ckespa and cka._domainkey on 9 Dec 2026. Kit record names ckespa and cka._domainkey follow Kit help guidance for verified sending domains.
- Public pages viewed 9 Dec 2026: Facebook group 828921456594314 preview showing 193 members, and Humanitix event resonance-choir-6-feb-2027 showing 17 host followers.

Research only at time of writing. Nothing was sent, posted, imported, merged or deleted during the audit itself. The next move was Daniele decision on the target system and launch rule above. Decisions taken later on 9 Dec 2026 are logged below.

## Decision log, 9 Dec 2026

- Daniele approved Kit as the system of record for marketing email, with a choir only segment inside the one generic Daniele Buatti audience. Live Kit tags checked the same day: choir tag 61 subscribers and choir-only tag 52 subscribers already exist. No Kit visual automations, rules, sequences or forms were found depending on the choir tag: one automation switched off with no action steps, no rules, one empty sequence, and one Charlotte form with zero subscribers. Recommendation stands to keep both tags until membership overlap is checked and website sync code points at choir-only.
- Ticket buyers are not auto added to Kit. Daniele considered auto adding on purchase, then decided to follow the research advice above: buyers are invited to opt in through service email links, hub signup and session QR cards.
- February Humanitix page published by Daniele on 9 Dec 2026. Facebook Community Hub poll posted by Daniele the same day, with booking and hub ballot links.
- Hub ballot expanded to four songs. Show Yourself already existed as a repertoire idea. The Promote to ballot button did not create a ballot entry in repeated live checks, so the equivalent ballot entry was created to match Daniele confirmed promotion intent and verified on the member voting page. Code fix for the promote button remains an open tidy job, as does ballot page copy that still says Three songs.
- Simpler combined email brief sent to the Publications chat for handling: one general Daniele Buatti broadcast, Piano by Heart Sat 19 Dec 2026 as feature card, Resonance Choir Sat 6 Feb 2027 as second card with vote call to action. Draft only until Daniele approves copy, audience and timing. Piano by Heart early access stays on its separate personal BCC list.
- Kit template audit, live layout checked read only: layout tags present as expected (preview text, message content, address, unsubscribe and subscriber preferences). Greeting personalisation lives in per send message content, not the layout. Template still links the old Facebook group share address, current group URL absent, worth updating in a tidy pass. One em dash character sits in a CSS comment only, not in sent copy.
- Poll close loop logged as executive-hub actionable 277, due 13 Dec 2026: screenshot the Facebook poll result, check hub ballot counts, record in the session catalogue, confirm the February song with Daniele, then update Humanitix February copy.
- Announcement touchpoint later on 9 Dec 2026: Daniele posting an Instagram Story save the date post for the February session today when leaving the library, alongside the Facebook Community Hub poll already sent and the hub ballot. Recorded here and in the launch rule above as the February announcement rhythm. No sends or changes were requested by this note beyond recording it.
