# Store links and Firestore rules

This note is for the next deploy. It does not change live Firebase by itself.

## Pull live Firestore rules before any `firebase deploy`

Live `firestore.rules` were edited in the Firebase Console after 20 December 2026.
The copy in git may be missing or older than Console.

Before any `firebase deploy` that includes Firestore:

1. Open Firebase Console → Firestore → Rules.
2. Copy the live rules into `firestore.rules` in this repo.
3. Commit that file.
4. Only then run `firebase deploy`.

Do not deploy rules from an outdated git copy, and do not overwrite Console rules from this branch.

## App Links / Universal Links placeholders

These files are templates only. Replace the placeholders after the Apple and Google developer accounts are active. Do not invent Team ID, bundle ID, package name, or SHA-256 values.

- `.well-known/apple-app-site-association`
  - `REPLACE_WITH_APPLE_TEAM_ID`
  - `REPLACE_WITH_IOS_BUNDLE_ID`
- `.well-known/assetlinks.json`
  - `REPLACE_WITH_ANDROID_PACKAGE_NAME`
  - `REPLACE_WITH_ANDROID_SHA256_CERT_FINGERPRINT`

Sign in with Apple is wired in the web login and signup screens with Firebase `OAuthProvider('apple.com')`. It starts working after Apple is enabled in Firebase Authentication and the Apple Developer account is active.
