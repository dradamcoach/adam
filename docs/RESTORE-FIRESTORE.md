# Restored Firestore rules and Cloud Functions

`firestore.rules` and `functions/` were deleted from `main` on 20 Dec 2026 (`aad50f3`, `f20e4f6`) while `firebase.json` still points at both.

This branch restores those files from the last `main` commit that still had them.

## Before any deploy

1. Open Firebase Console → Firestore → Rules.
2. Copy the live rules published on **21 Dec 2026, 8:44 AM**.
3. Diff that console copy against `firestore.rules` in this branch.
4. Keep any console-only edits that landed after 20 Dec. Do not overwrite them with this file.
5. Only after that diff, the owner may deploy. This branch does not deploy, merge, or write production data.

Cloud Functions (`functions/index.js`) are also restored from the same pre-deletion tree. Class triggers added later stay inactive until the owner deploys functions.
