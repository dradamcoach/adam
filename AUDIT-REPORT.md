# ADAM site audit

Live site tested: [https://adamxfit.com](https://adamxfit.com) on 17 December 2026. The page served is this repository’s `main` (`app.js?v=92`, GitHub Pages). Firebase project: `adam-32e6c`.

This pass did not change product code. No payment was sent. No message was sent to a real coach or client. No real class was joined and no real appointment was booked. The three test accounts are labelled `TEST`. Their passwords are not in this file.

## Executive summary

ADAM is a large single-page coaching app (vanilla JS, Firebase Auth, Firestore) with three intended account types: client, specialist, and company. The public homepage, language switch, client sign-up, six-step onboarding, and the client home all work on a desktop width and a phone width, in English and Arabic.

The product stops being a three-role platform as soon as someone leaves the marketing page.

- A specialist or company can submit an application, and the form does accept it. Signing in with that email does not open a specialist dashboard or a company panel. Both accounts are sent through client onboarding. The specialist tools and the company panel exist in the code and stay unreachable until an admin approves the request. This audit could not approve them.
- Paid access cannot be completed. The subscription screen says payment methods are not set up, the payment-details document is missing, and the `plans` collection has no price plan. It has one personal training plan, and any signed-in user can read it.
- The first time a client reaches home, a daily check-in and a welcome tour open together and stay on top of every later screen, including Store, Chat, and Subscription. They also stay in English after the interface is switched to Arabic.
- The `firestore.rules` file in git is not what production is enforcing. Shipping that file as-is would make private data easier to read than it is today. Production already has one serious hole: every signed-in user can read `plans`.

[Pull request #1](https://github.com/dradamcoach/adam/pull/1) (branch `cursor/homepage-coaching-upgrades-db09`) is not on the live site. It adds a homepage coach card, exercise clips, a booking calendar, story frames, and SEO pages. It does not fix roles, payments, the stacked dialogs, or the rules gap. It does add the `?lang=` switch that the live app ignores.

## How this was tested

| Surface | What was exercised |
|---|---|
| Desktop, about 1440px | Homepage, account type, guest, login, onboarding, team picker, client tiles, store, chat, classes, subscription |
| Phone, 390px | Arabic homepage, Arabic client onboarding, client home, company application result |
| English and Arabic | Homepage, account-type overlay, client onboarding, client home after the language toggle |
| Live Firebase | Auth sign-up for three test users, then reads and writes using only those users’ own documents, plus collection probes that recorded field names and allow/deny, not other people’s values |

Admin, the specialist client list, the company product panel, and a real payment were not reachable with these accounts. Those rows are marked from the code plus the live response, not from a finished click-through.

## Product map

The live app is `index.html` plus `app.js`. `adam-v6-*.js` is not loaded. `beta/` and the standalone `explore.html`, `builder.html`, `tasks.html`, `analytics.html`, and `reports.html` pages are a second, mostly sample-data layer (`adam-features.js` marks tasks, builder, analytics, and reports as “soon”).

| Role | How you get it | What you should land on |
|---|---|---|
| Client | Account type “Client”, or email sign-up | Six-step onboarding, optional team, then the client home |
| Specialist | Account type “Specialist”, application in `providerApplications` | After an admin creates `providers/{email}` and the email is verified: the clients dashboard |
| Company | Account type “Company” (gym, club, or store) | After an admin creates `companies/{email}` with `active: true`: the company panel in `company-store.js` |
| Admin | The legacy coach email, or `isAdminTeam` on a provider doc | Admin panel: payments, plans, applications, leads, access, store, stories |

There is no in-app link that makes a specialist belong to a company. A company publishes products (`companyProducts`) that show up in the client store as links to the company’s own shop. Payment for those products is outside ADAM. A client links to a specialist on the team picker (`providerPublic`), stored on the client as `team`, `teamEmails`, and `coachEmail`. If none is chosen, chat still falls back to the platform coach.

## Screenshots

Homepage, English, desktop:

![Homepage English](docs/audit-screenshots/home-en-desktop.png)

Homepage, Arabic, desktop (RTL, no horizontal overflow):

![Homepage Arabic](docs/audit-screenshots/home-ar-desktop.png)

Account type, first visit. Headings use a global `h1 { letter-spacing: 6px }`, so the title wraps oddly:

![Account type](docs/audit-screenshots/account-type.png)

Client home on first entry. The check-in and the tour are both open, and the tour sits on top of the check-in:

![Stacked dialogs](docs/audit-screenshots/client-modals.png)

The same pair still covers Subscription, Store, and Chat after those tiles are opened:

![Subscription behind the tour](docs/audit-screenshots/subscription-covered.png)

![Store behind the tour](docs/audit-screenshots/store-covered.png)

Phone width, after switching the app to Arabic. The dialogs stay in English, and the tour’s Skip / Let’s go row is cramped:

![Mobile dialogs](docs/audit-screenshots/client-mobile-modals.png)

Specialist sign-in (no provider document yet) is the client onboarding wizard, not a coach dashboard:

![Specialist lands in onboarding](docs/audit-screenshots/onboarding-en.png)

Company sign-in, Arabic, phone width. Same wizard. Layout itself is fine:

![Company lands in onboarding](docs/audit-screenshots/onboarding-ar-mobile.png)

The specialist application form does submit:

![Application received](docs/audit-screenshots/application-received.png)

On a phone the same heading wraps because of the 6px letter-spacing:

![Application received on a phone](docs/audit-screenshots/application-received-mobile.png)

## Client

The client test account completed onboarding (name, Egypt mobile, gender, date of birth, weight, height, health consent, activity, goal) and skipped team selection so no real specialist was notified.

| Feature | Status | Evidence | Suggested fix |
|---|---|---|---|
| Sign up / sign in (email) | Works | Auth account created. Login left the login card and opened onboarding. | Keep. |
| Google sign-in | Not exercised | Button is on the login and sign-up cards. Popup sign-in was not run from this environment. | Click it once on a machine with a Google session. |
| Email verification | Partly works | Banner: “Confirm your email — 3 days left”, with a resend countdown. The address is a `.test` domain, so the message cannot be received. New clients are not locked out for 3 days (`VERIFY_GRACE_DAYS`). | Expected for this inbox. Real inboxes should be checked separately. |
| Onboarding, 6 steps | Works | Finished and routed to “Choose your team”. English desktop and Arabic phone both render. | Keep. |
| Team picker | Works | Live roster loads (coaches and nutrition specialists, ratings, search, “Sort by nearest”). Skipped on purpose. | Keep. Do not treat a skipped team as “no coach” in chat: the inbox still shows the platform coach. |
| Client home | Partly works | Greeting “Hi TEST”, tiles for profile, store, consult, chat, activity, class, progress, team, injury, complaints, medical library, calculators, subscription. The home itself is covered by two dialogs. | Open one dialog at a time. Dismiss both when the user leaves home. Re-render them when the language changes. |
| Training / nutrition / rehab / activity | Partly works | Tabs are on the client screen. With no coach program yet, the home shows a rest day and 0% rings. Empty program is expected for a brand-new client. | Confirm a coach-assigned plan appears after a real assignment. Not visible in this pass. |
| Store | Partly works | Category “All”, supplement cards behind the dialog. `storeProducts` is readable while signed in. Checkout was not submitted. | Dismiss the dialogs so the grid can be used. |
| Chat | Partly works | Inbox shows “My team” (“your whole team + the AI assistant”) and a thread with the platform coach, “Start the conversation”. No message was sent. | Same dialog bug. Confirm an AI reply only in a thread that does not notify a real coach. |
| Classes | Partly works | “Other available classes” and a CrossFit / cardio card are behind the dialog. The console logged one 404 while this tile opened; the URL was not captured. | Find the 404 in the network log and point it at a real asset. |
| Consult, injury, complaints, medical library, calculators, progress | Partly works | Each tile opens real copy: consult form, body map, complaint form, reviewed medical articles (“Red flags…”), BMI/BMR/1RM/macros, InBody and check-ins. Nothing was submitted. | Usable once the dialogs are gone. |
| Subscription | Broken | Screen text: “No active subscription. Payment methods are not set up yet — contact your team.” `settings/payment` is missing. `plans` has no price document. | Add price plans and the Vodafone Cash / InstaPay / bank details, or hide the tile until they exist. |
| Guest mode | Works | “Try without an account” opens ADAM+ on this device only, with a “Sign up to keep it” path. | Say clearly that this data never reaches a coach. |
| Delete account | Not exercised | The control exists. It was not used. | No change from this audit. |

## Specialist

| Feature | Status | Evidence | Suggested fix |
|---|---|---|---|
| Application | Works | Logged-out form, specialty “Coach”, details filled, result heading “Request received”. | Admin should reject the TEST application when this audit is done. |
| Dashboard after sign-in | Broken | Sign-in opens client onboarding. There is no `providers/{email}` document, and a client cannot create one (write returned permission denied). | Approve from the admin panel, which writes `providers/{email}`. Until that exists the role does not exist at runtime. |
| Email gate | Missing for this test | Code sends any provider with `emailVerified === false` to the verify screen, with no 3-day grace. This inbox cannot receive mail, so even an approval would stop at verification. | Use a real inbox for the next specialist test. |
| Clients, programs, library, squads, bookings, adherence | Missing in this pass | Implemented for `currentProviderEmail` (clients filtered by `coachEmail` / `teamEmails`, libraries, squads, slots). Not opened, because the account never became a provider. | Re-test after approval and a verified email. |
| Provider subscription | Missing in this pass | Screen and `providerPlans` exist. `providerPlans` returned an empty list to a signed-in user. | Same as client billing: there is nothing to buy. |

## Company

| Feature | Status | Evidence | Suggested fix |
|---|---|---|---|
| Application (gym) | Works | Logged-out form returned “Request received” on a phone-width screen. | Admin should reject the TEST gym application. |
| Company panel | Broken | Sign-in, including in Arabic at 390px, opens client onboarding. `company-store.js` only opens when `companies/{email}.active === true`. A client write to that document was denied. The collection read is allowed (a missing doc returns “not found”, not “permission denied”). | Approval must create the company document. Then re-test add product, hide, delete, and the client store link. |
| Specialist linked to a company | Missing | No field ties a provider to a company. Companies only publish `companyProducts`. | Decide if that link is required. It is not in the model today. |
| `companyProducts` | Partly works | Signed-in list is allowed and currently empty. | Expected until a company is approved and adds products. |

## Linking

| Link | Status | Evidence | Suggested fix |
|---|---|---|---|
| Client → specialist | Works | Team picker reads public provider cards. Save writes `team` / `teamEmails` / `coachEmail` and notifies new members. This test used Skip, which only sets `onboarded: true` and does not notify. | Keep Skip for people who do not want a coach. The chat fallback still shows the platform coach, which is surprising after Skip. |
| Specialist → client | Partly works in code | `fetchMyClientDocs` queries `coachEmail` and `teamEmails`. The git rules let any provider read and write every client. Production was not proven either way, because this account is not a provider. | Make the rules match the query: a provider may read only clients who list them. |
| Specialist → company | Missing | See the company table. | Product decision. |
| Company → client store | Missing until approval | Store merge of `companyProducts` where `active == true` is coded. The list is empty. | Re-test after approval. |

## Payments and subscriptions

Manual transfer only (Vodafone Cash, InstaPay, bank). No Stripe or Paymob. An admin is supposed to confirm a reference and flip the subscription on.

| Feature | Status | Evidence | Suggested fix |
|---|---|---|---|
| Client price list | Missing | The only document in `plans` has `ownerKind`, `clientEmail`, `sessions`, `viewers`. It is a training plan, not a price. The admin UI filters those out with `!plan.ownerKind`, so the shop list is empty. | Put prices in their own collection. |
| Payment instructions | Missing | `settings/payment` does not exist. The subscription screen says methods are not set up. | Create the document, or hide checkout. |
| Provider price list | Missing | `providerPlans` list is empty. | Add plans or hide “My subscription” for specialists. |
| Who can read `plans` | Broken | Any signed-in user can list it. Confirmed with the client test account. | Restrict training plans to `viewers` (or move them). See Security. |

## Messaging, notifications, PWA

| Feature | Status | Evidence | Suggested fix |
|---|---|---|---|
| Client chat shell | Partly works | Inbox renders. No message sent, so the AI function was not triggered. `settings/public` has `aiEnabled: true` and `pushEnabled: true`. | Send one message from a test client who has no real coach assigned, and confirm who gets notified. |
| In-app notifications | Partly works | A query of `notifications` where `to` is the test user is allowed (0 rows). A minimal create was denied. The bell is on the page. | Confirm the create shape the app uses. The rules for this collection are not in git. |
| Push | Partly works | `manifest.webmanifest`, 192 and 512 icons, and `push-sw.js` all return 200. After sign-in, `serviceWorker.getRegistrations()` was 0. Registration happens when the user turns notifications on. | Expected until opt-in. Try the button on a real phone. |
| Installable app | Partly works | Manifest `display: standalone`, Arabic, RTL. Not installed in this pass. | Fine as a manifest. The dialogs will still cover the installed app. |

## Library, bookings, admin, beta

| Feature | Status | Evidence | Suggested fix |
|---|---|---|---|
| Exercise / food libraries | Not opened as a coach | Large local libraries ship in JS. Custom `myExercises` is readable by any signed-in user (name, muscle, equipment, notes). | Acceptable for a shared library. Do not store client-specific notes there. |
| Medical library | Works for a client | Approved articles render, including a red-flag article. | Keep the “approved only” filter. |
| Bookings | Partly works | Create of a booking whose client and provider are both the test account succeeded. The specialist calendar was not opened. A real slot was not taken. | Re-test as an approved specialist. |
| Admin | Not tested | Screens exist for payment details, plans, provider applications, leads, access, store orders, stories, complaints, tips. These accounts are not admins. | The owner needs to approve or reject the two TEST applications from that panel. |
| Explore / directory | Broken | `explore.html` is a beta page (HTTP 200). Publishing and reading `directory` / `directoryRequests` returned permission denied. The code comment says the lists stay “coming soon” until those rules are published. | Publish rules that allow a public read of approved listings and a create of one’s own request. |
| Tasks, builder, analytics, reports | Missing | Flags in `adam-features.js` are `'soon'`. Pages return 200 and are titled beta. They run on sample data and do not talk to Firebase. | Leave them off the main nav until they use real data. |
| v6 screens | Missing from the live app | Not referenced by `index.html`. | Do not treat that folder as the shipping product. |

## Languages and layout

The string table in `app.js` has 2,985 Arabic keys and 2,985 English keys, with no key present on only one side. Homepage copy, the account-type wizard, and onboarding follow the toggle. `documentElement.dir` becomes `rtl` for Arabic. Homepage and onboarding did not overflow at 1440px or 390px.

| Feature | Status | Evidence | Suggested fix |
|---|---|---|---|
| Homepage EN / AR | Works | Screenshots above. Overflow 0. | Keep. |
| `?lang=ar` / `?lang=en` | Broken on the live site | `app.js` on `main` reads only `localStorage`. A company-application URL with `?lang=ar` stayed English. PR #1 reads the query. | Merge that part of PR #1, or copy the few lines. |
| Check-in and tour | Partly works | Both strings exist in `adam-plus.js`, but the open dialogs do not rebuild when the language changes. After a switch to Arabic they were still English. | Re-render on the language button. |
| Headings | Broken on some screens | `style.css` sets `h1 { letter-spacing: 6px }`. The welcome hero overrides it. Account-type titles do not, so “Request received” wraps on a phone. | Remove the global tracking, or set `letter-spacing: 0` on `.at-h1`. |
| Library prose | Partly works | Many exercise and recipe strings are Arabic first, with English filled in unevenly. The UI chrome is in better shape than the library body. | Translate the strings clients actually see on an English program. |

## Security

The Firebase web config in `firebase-config.js` is a normal client config (api key, project id, app id). No service-account JSON and no OpenAI key are in the repo. The function reads `OPENAI_API_KEY` from a secret. `settings/welcome` (where the code keeps a secret) is not readable by the test client. `settings/public` is world-readable and holds the push endpoint URL, a VAPID key, and the flags above. A VAPID public key is expected to be public. The URL should be treated as an unauthenticated trigger if that Apps Script does not check a token.

Live rules are stricter than the file in git in several places, and looser in one important place.

| Check | Live result | Git `firestore.rules` | Suggested fix |
|---|---|---|---|
| One test user reads another test user’s `progress` or `clients` doc | Denied | `progress` allows every signed-in user. `clients` allows every provider, not only the assigned one. | Do not deploy this file as-is. It would open progress to every account. |
| `providers` list while logged out | Denied | `allow read: if true` | Keep production. The public cards already live in `providerPublic` (name, photo, specialties), which is world-readable on purpose. |
| `plans` list while signed in | Allowed. One document, a training plan with `clientEmail` and `sessions`. Zero price plans. | Any signed-in user | Critical. Split prices from personal programs, and allow a program read only when the user’s email is in `viewers`. |
| `settings/payment` | Missing, but the read itself is allowed | Any signed-in user | When the document is created, assume every client can see the account numbers. That may be intentional for a manual transfer. |
| `settings/welcome` | Denied for a client | Any signed-in user, if this file were deployed | Keep the secret document admin-only. |
| `providerApplications` create from the logged-out form | Succeeds | `allow create: if true` | Fine. Reads stay admin-only (a client list was denied). |
| `companies` read / write | Read allowed, write denied for a client | No match, so the file would deny even the admin write the approval button performs | Add rules before relying on the company panel. |
| `directory`, `directoryRequests` | Denied | Not in the file | The explore directory cannot work. |
| `users` registry write | Denied | Not in the file | `upsertUserRegistry` fails quietly on every login. |
| `notifications` create | Denied for a minimal document | Not in the file | Confirm the real payload. |
| `myExercises`, `classes`, `storeProducts` | Any signed-in user can read | Same | Classes include a `members` list. That exposes member emails to every account. Restrict the member list. |

`isCoach()` in the git file is “any `providers` document”, and that role can read and write every client, workout, nutrition plan, and chat. The app’s own comment says a non-admin should only query their clients. Those two are not the same rule. Production could not be checked with a real provider in this pass.

## Pull request #1

Not deployed. `articles.html`, `sitemap.xml`, and `robots.txt` are 404 on adamxfit.com. The branch adds `site-upgrades/` (coach card, eight local exercise clips, a Cairo-timezone calendar, three empty story frames, articles, canonical and hreflang tags). Booking on that branch copies the request or opens WhatsApp / email / Calendly only after `booking-config.js` is filled in. It does not write the existing `bookings` collection except on the signed-in team screen, where it fills the current form.

It fits the live app as a homepage layer. It does not fix the role gap, the empty billing catalog, the stacked dialogs, or the rules drift. The `?lang=` lines in that branch are the one change that matches a bug found here.

## What blocked the test accounts

| Account | Auth created | Application | What stopped the role |
|---|---|---|---|
| Client `test.client.64c1@cursor-agent.test` | Yes | Not required | Nothing structural. Onboarding finished. Email confirmation cannot be completed because `.test` is not a real inbox. The 3-day grace left the app usable. |
| Specialist `test.specialist.64c1@cursor-agent.test` | Yes | “Request received” | No admin approval, so no `providers` document. Sign-in is client onboarding. After approval the unverified email would stop on the verify screen, and this inbox cannot open that mail. |
| Company `test.company.64c1@cursor-agent.test` | Yes | “Request received” (gym) | No admin approval, so no `companies` document. Sign-in is client onboarding, in Arabic as well as English. The company panel never appeared. |

Please reject both pending applications in the admin panel when you are done with them. They are named `TEST Specialist Audit` and `TEST Company Audit Gym`.

## Priority

### Critical

1. **Any signed-in user can read `plans`, and the only document is someone’s training plan** (`clientEmail`, sessions, viewers). There is no subscription price in that collection. Move personal programs to a collection whose rules check `viewers`, and put prices somewhere else.
2. **Do not deploy the committed `firestore.rules` over production.** The file would let every signed-in user read every `progress` document, would make `providers` public, and would let every signed-in user read `settings`. Production is tighter than the file, except for `plans`.

### High

3. **Specialist and company never become those roles without an admin**, and this audit could not click Approve. Until `providers/{email}` or `companies/{email}` exists, both sign-ins are client onboarding. The company rules are missing from git entirely, so the approval write may also fail for the owner.
4. **Billing is not set up.** No payment-details document, no price plans, and the subscription screen tells the client to contact the team.
5. **The check-in and the welcome tour stack and never get out of the way.** They cover home, store, chat, classes, and subscription, on desktop and on a phone, and they stay English after an Arabic switch.
6. **Class member emails are readable by any signed-in user**, because `classes` allows a full document read.

### Medium

7. Global `h1 { letter-spacing: 6px }` makes account-type titles wrap, especially on a phone.
8. `?lang=` is ignored on the live app. PR #1 already has the fix.
9. The public directory (`directory` / `directoryRequests`) is denied, so Explore stays “coming soon”.
10. `users` and a simple `notifications` create are denied. Login still works because the registry write is swallowed. Push and the bell need a real-device check.
11. Tasks, builder, analytics, and reports are sample-data betas. They should not be presented as live tools.
12. Chat always offers the platform coach even after “continue without a team”.
13. Git rules and live rules have drifted across `companies`, `companyProducts`, `complaints`, `squads`, `notifications`, `health`, and `providerPublic`. The repo is not a safe source for the next rules deploy.

### Low

14. Service worker is not registered until the user opts in. The manifest and icons are fine.
15. Library body copy is less translated than the chrome. The chrome key set itself matches.
16. The v6 scripts are unused by `index.html`.
17. PR #1’s coach card, videos, calendar, stories, and articles are absent on the live site (`articles.html` is 404).
18. One 404 fired while opening Classes. The URL was not captured.

## Suggested order of work

1. Lock down `plans` and stop deploying `firestore.rules` until it is reconciled with production.
2. Reject the two TEST applications, then approve one real specialist and one company on a mailbox you can open, and re-test those dashboards.
3. Either configure payment details and price plans, or hide the subscription tiles.
4. Make the check-in and the tour a single dismissible layer that follows the language button.
5. Merge the `?lang=` and SEO pieces from PR #1 only after the rules and billing items above are decided. That PR does not replace this list.
