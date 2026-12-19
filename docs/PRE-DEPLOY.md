# Before you deploy

Do this in order. Nothing in this branch has been deployed.

## 1. Diff the rules

Production Firestore rules are not the file that used to be in git, and they are not this file yet.

1. Firebase console → Firestore → Rules → copy the live rules into a file.
2. Diff them against `firestore.rules` in this branch.
3. Expect this branch to be stricter: personal plans, progress logs, class rosters, provider emails, and ban flags.
4. If the live file allows something this file denies, check that the app still has another way to do that job before you publish.

## 2. Move the stray training plan

`plans` must hold prices only (`kind: "price"`). One existing document is a personal training plan (`ownerKind`). Until it is moved, a client price-list query is safe (it asks only for `kind == "price"`), but the document should not stay there.

In the console, move that document to `seasonPlans` or delete it if it is stale. Do not leave `ownerKind` inside `plans`.

## 3. Apps Script: keep it working, then hide its URL

`platform-config.js` ships with `backend: 'appsscript'`. In that mode the site
talks to Apps Script exactly as the live site does today (welcome mail, phone
push, chat AI, the specialist advisor, Drive files, Strava, InBody reading,
challenge boards, account purge). Merging this branch does not change that.

To hide the URL later:

1. `firebase deploy --only functions` (Blaze plan). This adds `forwardScript`,
   which reads `settings/server.url` and passes the caller's sign-in token to
   Apps Script, so the script keeps its own checks.
2. Copy the URL from `settings/public` into `settings/server` as field `url`.
3. Switch `platform-config.js` to `backend: 'functions'`, bump `app.js?v=` in
   `index.html`, merge, then send one welcome mail and one push to yourself.
4. Only after both arrive, delete `url` from `settings/public`.

## 4. Prices

`billing-config.js` has `enabled: false` and no prices. Leave it that way until you decide real amounts. Then set `enabled: true` and fill `plans` (or add Firestore docs with `kind: "price"`). Do not invent a price in git.

## 5. Deploy, in this order

```bash
firebase deploy --only firestore:rules,storage
firebase functions:secrets:set OPENAI_API_KEY
firebase deploy --only functions
```

Rules must be live before this branch is merged: classes (`classPublic`, `classes/{id}/members`) and the `pub_<hex>` specialist cards only work under the new rules. Functions can wait, because `platform-config.js` keeps Apps Script in use until you switch it (step 3).

Chat AI keeps using Apps Script (`ai_chat`) in both modes. `aiReply` (OpenAI) is deployed but not called by the page. The automatic OpenAI trigger stays off unless you set `settings/server.aiTrigger` to `true`. Leave it unset.

## 6. Republish public cards and classes

After rules are live, specialist cards whose ids are email addresses stop being public. Saving a specialist profile (or opening the admin provider list, which rewrites `providerPublic`) publishes `pub_<hex>` cards with no email.

Opening the coach class list copies class details into `classPublic` (no emails) and moves `members` into `classes/{id}/members/{email}`. Until a coach opens that screen once, clients see no classes. That is intentional.

## 7. Approve roles

Specialist and company applications stay pending until you press Approve in the admin panel. Sign-in before that shows “under review”, not the client questionnaire, unless they choose “Continue as a client”.

Reject the audit applications named `TEST Specialist Audit` and `TEST Company Audit Gym` if they are still pending.

## 8. Roll back

- Rules: paste the console copy from step 1 back and publish it.
- Functions: `firebase functions:delete aiReply uploadUserFile getUserFile forwardScript` only if you need the new callables gone. Do not delete `onChatMessageCreated` if you still want the old trigger; it no-ops unless `aiTrigger` is true.
- Site: revert the GitHub Pages branch to the previous commit.

Existing photos stored as data URLs keep working. Uploads still go to Drive through Apps Script in both modes, because `uploadUserFile` only accepts a person's own files and coaches upload for their clients. `getUserFile` serves any file that already has a `storagePath`.
