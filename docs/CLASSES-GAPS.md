# Classes on current main

This note describes the Classes port onto today's `main` (`app.js` v153 / `features/`). Nothing here is deployed.

## What current main already had

- Coach class list, edit, delete, photos, maps, live boards, members, and class exercises.
- Client class tab with booking on `classes/{id}.members`.
- Signed-in reads of `classes`, which the client tab still uses for boards and booking.

## What this port adds

- Saving a class writes `classPublic` immediately. Opening the coach home publishes any older class that has no public card.
- Deleting a class also deletes `classPublic` and member subdocuments.
- The form has a Cairo date and time, duration, in-person or online plus session link, price or free, coach, place, and capacity.
- **إلغاء الكلاس** marks the class `cancelled` and closes booking without deleting the record.
- Empty coach and client lists use the existing `adam-images/ad-sec-main.jpg` photo.
- Rules: a coach creates a class only with their own email. A client can still read signed-in class cards. Booking cannot pass capacity or book a cancelled class. `classPublic.memberCount` can move by one only.
- `onClassWritten` and `onClassMemberCreated` live in `functions/index.js`. They do nothing in production until functions are deployed.

## Still open

- Timed reminders before the class hour need a scheduler.
- Before deploying `firestore.rules`, diff this file against the live Firebase Console rules from 21 Dec 2026, 8:44 AM.
