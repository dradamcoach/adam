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

## 3. Remove the public script URL

`settings/public` is world-readable and today includes the Apps Script `url`.

1. Copy that URL into `settings/server` as field `url` (admin-only in the new rules).
2. Delete the `url` field from `settings/public`.
3. Leave `vapidKey`, `aiEnabled`, `pushEnabled`, and `enabled` on `settings/public`.

The client no longer reads or calls that URL. Chat AI, file upload, welcome mail, and push go through Cloud Functions, which check the Firebase sign-in token. The function reads `settings/server.url` only for welcome mail and push, and it does not forward the client's token to the script.

## 4. Prices

`billing-config.js` has `enabled: false` and no prices. Leave it that way until you decide real amounts. Then set `enabled: true` and fill `plans` (or add Firestore docs with `kind: "price"`). Do not invent a price in git.

## 5. Deploy, in this order

```bash
firebase deploy --only firestore:rules,storage
firebase functions:secrets:set OPENAI_API_KEY
firebase deploy --only functions
```

Then push this branch to GitHub so GitHub Pages updates the site. Deploy rules and functions before the site, or clients will call functions that are not there yet and see “the coach will reply”.

The automatic OpenAI trigger on every chat message stays off unless you set `settings/server.aiTrigger` to `true`. Leave it unset. The callable `aiReply` is the only AI path.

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

Existing photos stored as data URLs keep working. New uploads go through `uploadUserFile` into Cloud Storage. There is no production photo migration in this change.
