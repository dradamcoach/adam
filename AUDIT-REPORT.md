# ADAM site audit

Live site: [https://adamxfit.com](https://adamxfit.com), 17 December 2026. The page served is this repository’s `main` (`app.js?v=92`, GitHub Pages). Firebase project: `adam-32e6c`.

Investigation only. No product code was changed. No payment was sent. No message was sent to a real person. No real class was joined and no real appointment was booked. Writes were limited to the three `TEST` accounts. Passwords are not in this file.

The second pass re-checked specialist, company, and admin code paths, chat, store, classes, bookings, notifications, uploads, Cloud Functions, auth edges, the PWA, page weight, accessibility, SEO, and keys in the repo. Specialist and company dashboards were not opened in production: approval is an admin action, and these accounts have no `providers` or `companies` document. Their screens were read from `routeUser` in `app.js` and from `company-store.js`. The rules file was read line by line. A local emulator was not started: production is a different ruleset from the file, and the file’s effect is unambiguous. Live checks used only the test accounts.

Counts: **2 Critical, 7 High, 15 Medium, 5 Low.**

## Summary

Sorted by severity. “How easy” is the smallest group that can cause it.

| ID | Severity | What could happen | Who | How easy | Effort |
|---|---|---|---|---|---|
| F01 | Critical | Any signed-in person can read the only document in `plans`, and it is someone’s training plan, not a price | Clients, the business | Any signed-in user | Small |
| F02 | Critical | Publishing the rules file in git would let every signed-in user read every progress log, and would let every provider read every client and every chat | Clients, specialists | One deploy by an admin | Medium |
| F03 | High | Specialist login emails are public, because they are the document ids of `providerPublic` | Specialists | Anyone on the internet | Small |
| F04 | High | A client can set `coachEmail` to any address and would then show up on that coach’s list | Specialists, clients | Any signed-in user | Small |
| F05 | High | Specialist and company sign-in never opens those roles. Approval is manual, and the company write is missing from the rules file | Specialists, companies, the business | Anyone who signs up as those roles | Large |
| F06 | High | The app tells every client they have no subscription, while the code has billing turned off and there is nothing to buy | Clients, the business | Any signed-in client | Small |
| F07 | High | The check-in and the welcome tour open together and stay on top of the app, including after a language change | Clients | Every new client | Small |
| F08 | High | Class rosters, including member emails, are readable by any signed-in user | Clients | Any signed-in user | Small |
| F09 | High | The Apps Script address is public, and the app sends Firebase sign-in tokens and uploaded files to it | Clients, the business | Anyone on the internet can read the address | Medium |
| F10 | Medium | A client can file a store or class payment with any amount and any reference number | The business | Any signed-in user | Small |
| F11 | Medium | The first load is about 1.4 MB and 9 seconds to first render on a fast phone connection | Clients | Everyone who opens the site | Large |
| F12 | Medium | The installed app does not work offline. The service worker does not cache pages | Clients | Anyone who installs it | Medium |
| F13 | Medium | Search engines get the title “ADAM”, an Arabic-only description, and no sitemap. `?lang=` is ignored | The business | Anyone fetching the public HTML | Small |
| F14 | Medium | The public directory cannot be published or read. Explore stays on “coming soon” | Specialists, companies, clients | Any signed-in user who submits a listing | Medium |
| F15 | Medium | Account-type titles wrap because every `h1` is letter-spaced by 6px | Everyone on those screens | Anyone who opens account type | Small |
| F16 | Medium | Placeholder text is about 3.4:1 and white-on-green buttons about 3.3:1, under the 4.5:1 text bar | Everyone | Anyone looking at a form or a green button | Small |
| F17 | Medium | Skipping the team picker still opens a chat with the platform coach | Clients, the business | Any client who skips the team | Small |
| F18 | Medium | A client can create a private chat document and cannot delete it | Clients, specialists | Any signed-in user | Small |
| F19 | Medium | The user registry write fails, and a simple notification create fails | Clients, specialists | Any sign-in, any notification send | Medium |
| F20 | Medium | Tasks, the program builder, analytics, and reports are sample-data screens marked “soon” | Clients | Anyone who opens those beta pages | Small |
| F21 | Medium | Two different AI backends can answer the same chat. One is the Apps Script the screen calls. The other is a Cloud Function on every new message | Clients, the business | Any client message, if the function is deployed | Medium |
| F22 | Medium | Photos are stored inside Firestore documents, which cap near 1 MB. There is no Storage rules file | Clients, specialists | Anyone who uploads a photo on a plan or profile | Medium |
| F23 | Medium | The rules file and production disagree, so the next rules deploy is guesswork | The business | An admin deploy | Medium |
| F24 | Medium | There is no control to change role after sign-up. A provider account always wins over a client account | Specialists, companies | Anyone who applied and then signed in | Medium |
| F25 | Low | Opening Classes logged one 404. The address was not captured | Clients | Anyone who opens Classes | Small |
| F26 | Low | The homepage coach card, videos, calendar, stories, and articles from PR #1 are not on the live site | The business | Anyone who opens the live homepage | Small |
| F27 | Low | The button chrome is translated. A lot of library prose is still Arabic-first | Clients on English | Anyone who reads an exercise in English | Large |
| F28 | Low | The `adam-v6-*.js` screens are not loaded by the live page | No one on the live site | Not shipped | Small |
| F29 | Low | Custom exercises in `myExercises` are readable by every signed-in user | Specialists | Any signed-in user | Small |

## Detail

### F01. Personal plans are in a collection every account can read

**Severity:** Critical. **Who:** the person whose plan is stored, and every later client whose plan is saved the same way. **How easy:** any signed-in user. **Effort:** small.

**What could happen.** The subscription catalog and personal training plans share the collection `plans`. A list while signed in as the test client returned exactly one document. Its fields are `ownerKind`, `clientEmail`, `sessions`, `viewers`, `leadEmail`, `squadId`, and the rest of a season plan. There is no `price`. The admin shop already ignores these documents (`!plan.ownerKind` around `app.js` line 29526), so the shop is empty and the private plan is still readable.

**Evidence.** `GET /plans?pageSize=20` as the test client, 17 Dec 2026: 1 document, `ownerKind` set, no price fields. Rules in git, `firestore.rules` lines 149–152, allow any signed-in read. The save path that belongs in `seasonPlans` is `planSave` at `app.js` line 46545. An older copy of that shape is sitting in `plans`.

**Fix.** Move that document to `seasonPlans` (or delete it if it is stale). Allow a read only when the caller’s email is in `viewers` or is the owner. Keep prices in a collection that has no client fields.

### F02. The rules file in git would open client data

**Severity:** Critical if that file is published. It is not what production is running today. **Who:** every client. **How easy:** an admin running the deploy command in `DEPLOY.md`. **Effort:** medium.

**What could happen.** `firestore.rules` says any signed-in user can read `progress` (lines 88–91), any provider can read and write every `clients`, `workouts`, `nutrition`, `rehab`, and `chats` document (lines 13–20 and 52–172), and any signed-in user can read `settings` (lines 157–160). `isCoach()` is “this email has a `providers` document”, not “this email is on the client’s team”. The app itself says a non-admin should only query their own clients (`fetchMyClientDocs`, `app.js` lines 49732–49749).

Production is tighter on at least one point. A patch that set `accessOverride.blocked` on the test client’s own document returned permission denied, then a patch of `name` returned success. So a live client cannot clear an admin ban today. Publishing this file would remove that protection and would let every account read every progress log.

**Evidence.** `firestore.rules` lines cited above. `DEPLOY.md` lines 29–31 tell you to deploy that file. Live: `PATCH clients/{test}` field `accessOverride` → 403; field `name` → 200.

**Fix.** Do not deploy this file. Diff it against the rules actually published in the Firebase console, and write the per-client checks the app already assumes (`coachEmail` / `teamEmails` / `viewers`). Keep `accessOverride` writable by admins only.

### F03. Specialist emails are public document ids

**Severity:** High. **Who:** specialists. **How easy:** anyone on the internet, no account. **Effort:** small.

**What could happen.** `providerPublic` is world-readable. The fields on a card are name, photo, and specialty. The document id is an email address. Three sampled ids each contained `@` (lengths 18, 19, and 22). Those addresses were not copied into this report. Anyone can list them and use them for password guesses, spam, or F04.

**Evidence.** Unauthenticated `GET /providerPublic?pageSize=3` returned 200 and a next page. `firestore.rules` does not mention `providerPublic`; production allows the public read.

**Fix.** Use a random id. Keep the email in a field that only that specialist and admins can read.

### F04. A client can attach themselves to any coach

**Severity:** High. **Who:** specialists (unexpected clients) and the client (they share their record with someone they typed). **How easy:** any signed-in user who knows a coach email. F03 makes those emails public. **Effort:** small.

**What could happen.** The test client updated its own `coachEmail` to the other test account’s email, then cleared it. Both writes succeeded. `fetchMyClientDocs` loads clients with `where('coachEmail','==', me)`. A client who writes a real coach’s email would appear on that coach’s list without the coach accepting them. This test did not write a real coach’s email.

**Evidence.** `PATCH clients/{test-client}` `updateMask=coachEmail` → 200, then cleared → 200. `app.js` lines 49736–49742.

**Fix.** Do not let the owner of a client document write `coachEmail`, `team`, or `teamEmails`. Accept those only from the team-picker flow through a checked list of provider ids, or from the coach.

### F05. Specialist and company roles do not turn on

**Severity:** High. **Who:** specialists, companies, and the business (applications sit in a queue). **How easy:** every specialist or company sign-up. **Effort:** large, because approval, email verification, and company rules all have to work together.

**What could happen.** Both application forms returned “Request received”. Signing in still opens the six-step client onboarding, in English on a desktop and in Arabic on a phone. Nothing in the account promotes itself.

What the code would show after approval:

- A provider with an unverified email is sent to the verify screen and does not get the 3-day client grace (`app.js` lines 8412–8420). This test inbox cannot receive mail, so approval alone would still not open the dashboard.
- Any other provider lands on the same clients screen as a coach (`app.js` lines 8423–8447). Bookings show only if the specialty has `books`. Medical clearance shows only for specialties with `clears`. Admin shows only for `isAdminTeam` or the legacy coach. Squads and the library hub show for every provider.
- The company panel is a separate overlay in `company-store.js`. It opens only when `companies/{email}.active` is true (lines 326–339). It edits a store link and `companyProducts`. It does not manage specialists. Payment for those products happens on the company’s own site.
- There is no link from a specialist to a company anywhere in the model.

The approval button for a company writes `companies/{email}` (`app.js` lines 36690–36699). That collection is not in `firestore.rules`, so a deploy of the file would make the approval fail. Production currently allows a client to read `companies/{email}` (missing doc returns “not found”, not “permission denied”) and denies a client write.

**Evidence.** UI sign-in of both test accounts landed on `#onboarding-screen`. Screenshots `docs/audit-screenshots/onboarding-en.png` and `onboarding-ar-mobile.png`. Application result `application-received.png`.

**Fix.** Approve or reject the two TEST applications. Add company rules before relying on that button: the signed-in company may read and update only its own document and its own products; clients may read active products. Then re-test with a mailbox that can open the verification message.

### F06. Billing UI and billing code disagree, and nothing is for sale

**Severity:** High. **Who:** clients (they are told to pay) and the business (no one can pay). **How easy:** any signed-in client opens Subscription. **Effort:** small to hide it, medium to turn billing on for real.

**What could happen.** `FREE_MODE` is `true` (`app.js` line 7977), and the trial lock returns immediately (`trialDaysLeft`, line 7981). The subscription screen still says there is no active subscription and that payment methods are not set up. `settings/payment` does not exist. `providerPlans` is empty. `plans` has no price document (F01). Provider billing is a banner only: the comment at line 31063 says a specialist without a subscription keeps full access.

Payments, when configured, are a typed reference for Vodafone Cash, InstaPay, or a bank transfer. There is no card charge in the repo.

**Evidence.** Subscription screenshot `docs/audit-screenshots/subscription-covered.png` (the sentence was read from the live DOM: “No active subscription. Payment methods are not set up yet”). `GET settings/payment` → 404. `GET providerPlans?pageSize=2` → 200 and an empty body.

**Fix.** While `FREE_MODE` is on, hide the subscription tile and the “no active subscription” copy. When you turn billing on, add prices and payment details in the same change, and do F01 first so prices are not mixed with private plans.

### F07. Two dialogs cover the client app

**Severity:** High. **Who:** clients. **How easy:** the first visit to home after onboarding. **Effort:** small.

**What could happen.** The daily check-in and the “Welcome to ADAM” tour open together. The tour sits on top of the check-in. Both stay up after the user opens Store, Chat, Classes, or Subscription, and both stay in English after the interface is switched to Arabic. On a 390px screen the tour’s Skip and Let’s go row is cramped.

**Evidence.** Screenshots `client-modals.png`, `store-covered.png`, `chat-covered.png`, `subscription-covered.png`, `client-mobile-modals.png`. Check-in strings are bilingual in `adam-plus.js` line 411, but the open dialog is not rebuilt when `lang` changes.

**Fix.** Open one dialog. Close both when leaving home. Re-render them inside the language toggle.

### F08. Class rosters include emails

**Severity:** High. **Who:** clients who join a class. **How easy:** any signed-in user. **Effort:** small.

**What could happen.** `classes` allows any signed-in read (`firestore.rules` lines 174–176). A one-document page returned fields `members`, `name`, `sport`, and `time`. `members` is the list of email addresses. The join rule itself is careful: a user may only add or remove their own email, and only up to `capacity`.

**Evidence.** `GET /classes?pageSize=1` as the test client → 200, field names above. The values were not stored.

**Fix.** Split a public view (name, time, sport, seats left) from the roster. Let only the coach and the member themselves see emails.

### F09. The automation URL is public, and the app posts sign-in tokens to it

**Severity:** High. **Who:** clients (their token and their files) and the business (Drive, mail, and AI cost). **How easy:** anyone can read the URL; using it still depends on what the script checks. **Effort:** medium.

**What could happen.** `settings/public` is readable with no login. Its fields include `url`, `vapidKey`, `aiEnabled`, `enabled`, and `pushEnabled`. The URL is the Google Apps Script used for welcome mail, push, AI chat, and file upload. `scriptCall` (`app.js` lines 39682–39692) posts the user’s Firebase ID token to that URL. Chat AI does the same (lines 30267–30276). File upload sends the file bytes too, up to 15 MB, including consult PDFs and voice notes (lines 39678–39723). The code’s comment says the script is supposed to check that the caller is the client or their team before it returns a file. This audit did not call the script.

The VAPID key is a public push key. The comment in the admin screen says so. The script URL is not in that category: anyone who can read it can try the endpoint.

No service-account JSON and no OpenAI or Gemini key are in the repo. `functions/index.js` reads `OPENAI_API_KEY` from a secret. The Firebase web config in `firebase-config.js` is a normal public client config. The same api key is repeated in `adam-v6-home.js` line 154, which is not loaded by the live page.

**Evidence.** Unauthenticated `GET settings/public` → 200, field names only. `aiEnabled`, `enabled`, and `pushEnabled` are true. The URL value was not copied.

**Fix.** Stop publishing the script URL on a world-readable document. Give the script a check that the ID token is valid and that the caller may see that file, and reject everything else. Prefer Firebase Storage with rules for uploads so file bytes are not posted to a third party.

### F10. Payment claims are whatever the client types

**Severity:** Medium. **Who:** the business, if staff fulfill an order from the reference alone. **How easy:** any signed-in user. **Effort:** small.

**What could happen.** Store checkout writes `total`, `method`, and `reference` from the browser (`app.js` lines 35866–35888). Rules allow the create when `clientEmail` is the caller (`firestore.rules` lines 287–290) and do not check the price against the product. The same pattern exists for subscription payments: the client types a transfer reference and an admin is supposed to confirm it. No order was submitted in this audit. `FREE_MODE` means a fake reference does not unlock the app today. It can still create a store order.

**Fix.** When billing is real, set the price on the server from the product id, and do not fulfill until a person matches the reference to a transfer. Until then, treat every “I paid” row as unverified.

### F11. The first load is heavy on a phone

**Severity:** Medium. **Who:** clients and specialists on mobile data. **How easy:** opening the site. **Effort:** large.

**What could happen.** The homepage pulls 57 script and style files that sit next to `app.js`, about 5.2 MB raw and 1.3 MB gzipped, before images. `app.js` alone is 2,265,138 bytes (585,927 gzipped). A headless phone viewport on a fast-3G profile (1.6 Mbps down, 150 ms delay, cache off) reached DOMContentLoaded in 8.9 seconds, with 76 resources and 1,429,845 bytes transferred. `loadEventEnd` had not fired yet because the test waited for DOMContentLoaded. Libraries for every sport and recipe are imported at the top of `app.js`, so a visitor downloads them before they have an account.

**Fix.** Load libraries when the user opens them. Split `app.js`. Keep the homepage to the shell, the account-type step, and one image.

### F12. The PWA does not work offline

**Severity:** Medium. **Who:** clients who install the app or lose signal in a gym. **How easy:** install, then go offline. **Effort:** medium if you want offline plans; small if you only want the label to match reality.

**What could happen.** `manifest.webmanifest` is valid (`standalone`, icons, Arabic). `icon-180.png` and `icon-badge.png` return 200. After sign-in, `serviceWorker.getRegistrations()` was 0. `push-sw.js` registers only when the user turns notifications on, and its comment (lines 6–8) says it caches nothing so deploys are not stuck. There is no offline shell, no cached plan, and no offline queue.

**Fix.** Either say the install is online-only, or cache the shell and the signed-in user’s own plan, and still skip caching `app.js` forever.

### F13. SEO basics are missing on the live page

**Severity:** Medium. **Who:** the business (discovery). **How easy:** any fetch of the public HTML. **Effort:** small.

**What could happen.** `index.html` title is `ADAM`. The meta description is Arabic only, while `<html lang>` starts as `en`. There is no canonical, Open Graph, or hreflang in that file. `sitemap.xml`, `robots.txt`, and `articles.html` are 404 on the live site. `app.js` on `main` does not read `?lang=`. A company-application URL with `?lang=ar` stayed English until the on-page toggle. PR #1 adds the query, the tags, the sitemap, and two articles. It is not deployed.

**Fix.** Take the SEO and `?lang=` parts of PR #1. They do not fix F01–F09.

### F14. The public directory is closed

**Severity:** Medium. **Who:** specialists and companies who want a public page, and clients using Explore. **How easy:** submitting a listing. **Effort:** medium.

**What could happen.** `explore.html` returns 200 and is a beta page. `adam-features.js` turns Explore on and marks tasks, builder, analytics, and reports as `soon`. Creating `directoryRequests` and querying `directory` where `status == published` both returned permission denied. The code comment at `app.js` line 48558 says the lists stay “coming soon” until those rules exist. The collections are not in `firestore.rules`.

**Fix.** Publish rules for “anyone may read a published listing” and “a signed-in user may create and read their own request”. Do not ship the sample listings (`exploreSample` is already false).

### F15. Headings are tracked too wide

**Severity:** Medium. **Who:** anyone on the account-type flow. **How easy:** opening the site the first time. **Effort:** small.

**What could happen.** `style.css` lines 32–36 set `h1 { letter-spacing: 6px }`. The welcome hero overrides it. `.at-h1` does not, so “Request received” wraps onto two lines on a phone.

**Evidence.** `docs/audit-screenshots/account-type.png`, `application-received-mobile.png`.

**Fix.** Set `letter-spacing: 0` on `.at-h1`, or drop the global rule.

### F16. Two text colors miss the contrast bar

**Severity:** Medium. **Who:** people reading forms and green buttons, more so in sunlight or with low vision. **How easy:** any form. **Effort:** small.

**What could happen.** Placeholder `#5b6d87` on field `#0e1729` is 3.39:1. White on brand `#16a34a` is 3.30:1. Body ink on the page background is 16.8:1, and muted text on the background is 7.3:1, so those are fine. Inputs do show a green focus ring (`style.css` lines 164–168) even though `outline` is `none`, so focus is not invisible. There is no skip link. The account-type layer is a dialog and does not move focus into itself.

**Fix.** Lighten placeholders to at least 4.5:1 and darken the green behind white button text. Move focus into the account-type dialog when it opens.

### F17. Skip team still starts a coach chat

**Severity:** Medium. **Who:** clients who wanted no coach, and the platform coach who then has a thread. **How easy:** Skip on the team screen. **Effort:** small.

**What could happen.** Skip only sets `onboarded: true` (`app.js` lines 33182–33189) and does not notify. The inbox still shows “My team” and a thread with the platform coach, because `loadClient` falls back to `COACH_EMAIL` (line 17694). No message was sent in this audit.

**Evidence.** Live inbox text: “Your whole team + the AI assistant” and “ADAM / Start the conversation”. Screenshot `chat-covered.png`.

**Fix.** If `coachEmail` is empty, do not open a thread to the platform coach. Offer “choose a team” instead.

### F18. Private chats can be created and not deleted

**Severity:** Medium. **Who:** the two people named on the thread. **How easy:** any signed-in user. **Effort:** small.

**What could happen.** `dms` is not in `firestore.rules`. Production allowed the test client to create `dms/{client}__{specialist}` with both test emails and an audit flag, and to update that flag. Delete returned permission denied. No message was written and no real person was named. An empty thread between the two test accounts is still there. A client can open a DM shell with any provider email the same way.

**Fix.** Allow create only when the provider id is a real provider and the client is on their team. Allow the client to delete their own empty thread. Delete the audit thread when convenient.

### F19. Sign-in bookkeeping and notifications fail closed

**Severity:** Medium. **Who:** clients and specialists who expect the bell and the registry. **How easy:** every sign-in; every notification write. **Effort:** medium, because the live rules for these collections are not in git.

**What could happen.** `upsertUserRegistry` writes `users/{uid}` and swallows errors (`app.js` lines 49669–49684). A patch to `users/{a test id}` returned permission denied, so the registry never fills. A minimal `notifications` create was denied. A query of `notifications` where `to` is the test user was allowed and returned no rows, so reading one’s own bell is probably fine and creating one is not. Push therefore depends on the Apps Script path in F09. The bell UI is on the page.

**Fix.** Add rules: a user may write only their own `users/{uid}`, and a sender may create a notification whose `to` is a teammate. Confirm with one test notification between the two test accounts.

### F20. Four beta tools are still sample data

**Severity:** Medium. **Who:** anyone who treats those pages as live. **How easy:** open `tasks.html`, `builder.html`, `analytics.html`, or `reports.html` (all HTTP 200). **Effort:** small to hide, large to finish.

**What could happen.** `adam-features.js` sets `tasks`, `builder`, `analytics`, and `reports` to `'soon'`. The file’s comment says they use sample data and do not talk to Firebase. They are not the main `index.html` tabs, but they are public URLs.

**Fix.** Leave them unlinked until they read real data. Do not turn `exploreSample` on.

### F21. Two AI backends

**Severity:** Medium. **Who:** clients (duplicate or missing replies) and the business (two bills). **How easy:** a client message, if the Cloud Function is deployed. Deployment was not checked, because that would mean writing a chat message. **Effort:** medium.

**What could happen.** The screen calls the Apps Script (`requestAiReply`, `app.js` line 30245). `functions/index.js` `onChatMessageCreated` also replies with OpenAI whenever a message with `sender == 'client'` is created, using the Admin SDK, so it bypasses rules. If both are deployed, one client line can produce two answers and two charges. The function’s prompt refuses diagnosis and payment decisions, which is the right boundary, but it still sends the chat text to OpenAI.

**Fix.** Pick one backend. If the function stays, do not also write an AI reply from the browser.

### F22. Uploads sit inside Firestore documents

**Severity:** Medium. **Who:** clients and coaches when a plan or profile save fails for size, and anyone whose photo is in a document they can read. **How easy:** upload a photo on a program. **Effort:** medium.

**What could happen.** There is no `storage.rules` and the app never calls Cloud Storage. The bucket name in the web config is unused. Profile and product photos are data URLs. `docTooBig` (`app.js` lines 10792–10814) stops a save near 900 KB and the comment says Storage is the real fix. Larger consult files go to Google Drive through F09, not through Storage. Chat text is assigned with `textContent` (for example line 10165), so a stored message does not become HTML.

**Fix.** Put images in Storage with rules: the owner and their team can read, the owner can write, and size and type are limited. Keep the 1 MB guard until that exists.

### F23. Production rules and the git file are different documents

**Severity:** Medium. **Who:** whoever next runs `firebase deploy --only firestore:rules`. **How easy:** that one command. **Effort:** medium. Do this together with F02, not as a second rewrite.

**What could happen.** Live, and not in the file: `providerPublic` is public, `companies/{id}` is readable, `companyProducts` is listable, own `notifications` and own `complaints` queries succeed, a `squads` membership query succeeds, `health/{email}` read is allowed, and `accessOverride` updates are denied. In the file, and not what we saw live: `progress` is world-readable to signed-in users, `providers` is public, `settings` is readable by every account, and `providerApplications` create is unconditional. The UI create of an application did succeed while logged out, which matches the file’s create rule more than a fully locked collection. `directory` is denied live and absent from the file.

**Fix.** Export the live rules, commit those, then edit. Do not paste the current file over production.

### F24. Role does not change after sign-up

**Severity:** Medium. **Who:** someone who picked the wrong role, and every unapproved specialist. **How easy:** sign up, then sign in again. **Effort:** medium.

**What could happen.** Account type is stored in `localStorage` (`adam-acct-type`), not on the user. `routeUser` checks `providers/{email}` first. If that document exists, the person is a specialist even if they also have a client document. If it does not, they are a client. The company panel is a third overlay that can sit on top of either. There is no “become a specialist” control inside the signed-in app; the only path is the logged-out application. A provider can open “myself as a client” (`startPersonalClient`, line 17659), which is a preview, not a second account. Password reset does not reveal whether an email exists: a reset for the test account and for a nonexistent `@cursor-agent.test` address both returned success. Providers cannot delete themselves (`delacc_provider`).

**Fix.** Store the requested role on the user. After approval, send them to the matching home. Until approval, say “waiting for review” instead of client onboarding.

### F25. A 404 while opening Classes

**Severity:** Low. **Who:** clients on that tile. **How easy:** open Classes. **Effort:** small, once the URL is known.

**What could happen.** The console logged one failed resource as the Classes tile opened. The URL was not captured. The class list itself rendered behind the tour (“Other available classes”, a CrossFit card). This is not the roster issue in F08.

**Fix.** Reload Classes with the network log open and fix the missing asset.

### F26. PR #1 is not on the live site

**Severity:** Low. **Who:** visitors who were meant to see the coach card, videos, calendar, and articles. **How easy:** open the live homepage. **Effort:** small to merge, after F01 and F02.

**What could happen.** `articles.html`, `sitemap.xml`, and `robots.txt` are 404. The branch `cursor/homepage-coaching-upgrades-db09` adds those, plus a coach card, local exercise clips, a Cairo calendar, and empty story frames. Booking there copies the request or opens WhatsApp only after `booking-config.js` is filled in. It does not fix roles, billing, dialogs, or rules.

### F27. Library prose is behind the chrome

**Severity:** Low. **Who:** clients using English. **How easy:** open an exercise or a recipe. **Effort:** large.

**What could happen.** The `TEXT` table has 2,985 Arabic keys and 2,985 English keys, with none on only one side. Homepage, account type, and onboarding follow the toggle, and Arabic sets `dir=rtl` with no horizontal overflow at 1440px or 390px. Many exercise and food strings are still Arabic-first with a partial English line.

**Fix.** Translate the strings that appear on an English client’s program. Do not block the security fixes on this.

### F28. v6 is not the shipping app

**Severity:** Low. **Who:** no one on adamxfit.com. **Effort:** small to ignore, large to adopt.

**What could happen.** `index.html` does not load `adam-v6-*.js`. Those files include another copy of the Firebase api key. Treating them as the product will send fixes to the wrong place.

**Fix.** Leave them out of the deploy, or delete them when you are sure nothing links to them.

### F29. Shared custom exercises are readable by every account

**Severity:** Low. **Who:** specialists who put private notes on a custom exercise. **How easy:** any signed-in user. **Effort:** small.

**What could happen.** `myExercises` allows any signed-in read (`firestore.rules` lines 102–105). A sample document had `name`, `muscle`, `equipment`, and `notes`. That matches a shared library. It is a problem only if `notes` is about a client.

**Fix.** Keep the shared library, and do not store client-specific notes on those documents.

## What the unapproved roles would see

Read from code, not from a signed-in specialist session.

**Specialist, after a `providers` document exists and the email is verified.** The clients screen: their clients (query by `coachEmail` and `teamEmails`), adherence, chat inbox, squads, library hub, bookings if the specialty takes appointments, medical clearance if the specialty can clear, their own profile, and a subscription banner that does not lock them out. They do not see the admin panel unless `isAdminTeam` is set. Under the git rules they could also read every other coach’s clients. Under a correct ruleset they would see only their own.

**Company, after `companies/{email}.active` is true.** A full-screen panel: store URL, add product, hide, delete, QR. Products with `active == true` are meant to show in the client store as links out. No specialist roster, no client programs, no in-app payment.

**Admin, legacy coach or `isAdminTeam`.** The panel in `index.html` from line 426: daily report, payment details, welcome-mail and AI and push settings, public client count, price plans, provider price plans, payment requests, chat reports, complaints, store products and orders, challenges, rewards, social reports, success stories, homepage leads, provider and place applications, tips, and access lookup (extend or block). Several of those write collections that are missing from `firestore.rules` (complaints, challenges, rewards, directory, chat reports, companies). Live behavior for an admin was not tested.

## Recommended fix order

1. **F01.** Move the personal plan out of `plans` and stop any signed-in user from reading it. This is live now.
2. **F02 and F23 together.** Export the live rules, commit them, and do not deploy the file that is in git. Keep ban flags admin-only. Limit providers to their own clients before you approve a second specialist.
3. **F03.** Stop using email addresses as public document ids.
4. **F04.** Stop clients from writing `coachEmail` themselves.
5. **F08.** Hide class member emails from other clients.
6. **F09.** Take the Apps Script URL off the public settings document and check tokens before returning files.
7. **F06.** Hide the subscription tile while `FREE_MODE` is on. Add prices only after F01.
8. **F07.** One dialog, and rebuild it when the language changes.
9. **F05 and F24.** Company rules, a real approval, and a “waiting for review” screen instead of client onboarding. Reject the two TEST applications (`TEST Specialist Audit`, `TEST Company Audit Gym`) when you are done with them.
10. **F10, F15, F16, F17, F18.** Payment checks, heading spacing, contrast, the skip-team chat, and DM delete. All small.
11. **F11, F12, F13, F14, F19–F22.** Page weight, offline, SEO (the `?lang=` piece of PR #1), the directory, notifications, the extra AI function, and Storage.
12. **F25–F29.** The classes 404, the rest of PR #1, library translation, and the unused v6 files.

## Checks that held

- One test client could not read the other test account’s `clients` or `progress` document.
- Password reset returned success for both a real test address and a nonexistent `@cursor-agent.test` address, so the reset API did not reveal which one exists.
- Chat lines are written into the page with `textContent`.
- The class join rule only lets a user add or remove their own email, and only up to capacity.
- No service-account file and no model API key are committed. The Firebase web api key is the normal public client config.
- Homepage and onboarding did not overflow horizontally at 1440px or 390px, in either language.
- Guest mode stays on the device and offers “Sign up to keep it”.

## Accounts

Emails only. Passwords are in the agent store file `test-accounts.txt`, not here.

| Email | Role | What happened |
|---|---|---|
| `test.client.64c1@cursor-agent.test` | Client | Onboarding finished. Team was skipped so no real specialist was notified. Email confirmation cannot be received; the 3-day grace left the app usable. |
| `test.specialist.64c1@cursor-agent.test` | Specialist | Application accepted by the form. Sign-in is still client onboarding. No provider document. |
| `test.company.64c1@cursor-agent.test` | Company (gym) | Application accepted by the form. Sign-in is still client onboarding. No company document. |

An empty DM document exists between the client and specialist test accounts, with an audit flag and no messages. The client cannot delete it (F18).
