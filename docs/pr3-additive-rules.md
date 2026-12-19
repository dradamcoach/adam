# What PR #3 needs from the live Firestore rules

Use this if the live console rules stay as they are (the laptop publish adds
rehab photos, the gym network and chat reports/complaints). PR #3's code then
needs only the four blocks below, added on top. No existing line changes.

Tested in the emulator on top of the Dec 12 copy of the live rules
(`adam-squad-privacy/test-full.rules`): 4 of 4 pass
(`rules-tests/additive-live.test.mjs`, run with `RULES_FILE=<live + blocks>`).

## The four blocks

What each one is for:
- `classPublic`: the client class list now reads class cards without member emails.
- `classes/{id}/members/{email}`: a booking is one document per member.
- `providerPublic` with `pub_<hex>` ids: specialist cards no longer use the email as the id.
- `providerApplications` own read: the "under review" screen after a specialist or company signs up.

```
    // ===== PR #3 (claude/pr3-safe-fixes) needs these on top of the live rules =====
    // Additive only: no existing line changes. Uses the live helpers
    // isSignedIn(), isCoach(), isOwner(). Paste before the last two braces.

    // Public class cards without member emails. Clients read; specialists write;
    // a client may only move memberCount by one when booking or cancelling.
    match /classPublic/{classId} {
      allow read: if isSignedIn();
      allow create, delete: if isCoach();
      allow update: if isCoach()
        || (isSignedIn()
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['memberCount'])
          && (request.resource.data.memberCount == resource.data.get('memberCount', 0) + 1
            || request.resource.data.memberCount == resource.data.get('memberCount', 0) - 1)
          && request.resource.data.memberCount >= 0
          && request.resource.data.memberCount <= resource.data.get('capacity', 100000));
    }

    // Class roster, one document per member, so emails stay out of the card.
    match /classes/{classId}/members/{memberEmail} {
      allow read: if isCoach() || isOwner(memberEmail);
      allow create, delete: if isCoach() || isOwner(memberEmail);
    }

    // Specialist cards under pub_<hex> ids, with no email field.
    match /providerPublic/{cardId} {
      allow read: if cardId.matches('pub_[0-9a-f]+');
      allow create, update: if isCoach()
        && cardId.matches('pub_[0-9a-f]+')
        && !request.resource.data.keys().hasAny(['email']);
      allow delete: if isCoach();
    }

    // A person may read their own pending application ("under review" screen).
    match /providerApplications/{appId} {
      allow read: if isSignedIn() && resource.data.email == request.auth.token.email.lower();
    }
```

## Not needed now

- Everything else in this branch's `firestore.rules` tightens access (audit
  findings F01, F02, F04, F08, F14, F18, F19, F29). The code works without it.
  Replacing the whole live file with it is a separate decision, with its own
  diff against the console.
- `settings/server`: only needed when `platform-config.js` switches to
  `'functions'`. At that point the live `settings` rule must stop letting every
  signed-in user read `settings/server` (the Dec 12 copy has
  `allow read: if isSignedIn();` for all settings documents). That is a change
  to an existing line, so it waits for that step.

## After publishing

Open the coach class list once so existing classes get their public cards and
member documents. Until then clients see an empty class list.
