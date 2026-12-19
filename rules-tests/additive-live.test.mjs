// Checks docs/pr3-additive-rules.md on top of a copy of the live rules.
// Run: RULES_FILE=/path/to/live-plus-blocks.rules node --test rules-tests/additive-live.test.mjs
import { readFileSync } from 'node:fs';
import { before, after, beforeEach, test } from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, deleteDoc, collection, query, where, increment } from 'firebase/firestore';

const CLIENT = 'client@test.com';
const OTHER = 'other@test.com';
const COACH = 'coach@test.com';
let env;
function db(addr) {
  return env.authenticatedContext(addr.replace(/[@.]/g, '-'), { email: addr, email_verified: true }).firestore();
}
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-adam-live',
    firestore: { rules: readFileSync(process.env.RULES_FILE, 'utf8') }
  });
});
after(async () => { await env.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const ad = ctx.firestore();
    await setDoc(doc(ad, 'providers', COACH), { name: 'Coach', specialty: 'coach' });
    await setDoc(doc(ad, 'classPublic', 'c1'), { name: 'Class', memberCount: 1, capacity: 2 });
    await setDoc(doc(ad, 'classes', 'c1', 'members', OTHER), { email: OTHER });
    await setDoc(doc(ad, 'providerApplications', 'app_1'), { email: CLIENT, status: 'pending' });
    await setDoc(doc(ad, 'providerApplications', 'app_2'), { email: OTHER, status: 'pending' });
  });
});

test('classPublic: clients read and move memberCount by one only', async () => {
  await assertSucceeds(getDocs(collection(db(CLIENT), 'classPublic')));
  await assertSucceeds(setDoc(doc(db(CLIENT), 'classPublic', 'c1'), { memberCount: increment(1) }, { merge: true }));
  await assertFails(setDoc(doc(db(CLIENT), 'classPublic', 'c1'), { memberCount: increment(1) }, { merge: true }));
  await assertFails(setDoc(doc(db(CLIENT), 'classPublic', 'c1'), { name: 'Hacked' }, { merge: true }));
  await assertSucceeds(setDoc(doc(db(COACH), 'classPublic', 'c2'), { name: 'New', memberCount: 0 }));
});

test('class members: own seat only, coach sees all', async () => {
  await assertSucceeds(setDoc(doc(db(CLIENT), 'classes', 'c1', 'members', CLIENT), { email: CLIENT }));
  await assertFails(setDoc(doc(db(CLIENT), 'classes', 'c1', 'members', 'x@test.com'), { email: 'x@test.com' }));
  await assertFails(getDoc(doc(db(CLIENT), 'classes', 'c1', 'members', OTHER)));
  await assertSucceeds(getDoc(doc(db(COACH), 'classes', 'c1', 'members', OTHER)));
  await assertSucceeds(deleteDoc(doc(db(CLIENT), 'classes', 'c1', 'members', CLIENT)));
});

test('providerPublic pub_ cards: coach writes without email, anyone reads', async () => {
  await assertSucceeds(setDoc(doc(db(COACH), 'providerPublic', 'pub_1a2b'), { name: 'Coach' }));
  await assertFails(setDoc(doc(db(COACH), 'providerPublic', 'pub_1a2c'), { name: 'Coach', email: COACH }));
  await assertFails(setDoc(doc(db(CLIENT), 'providerPublic', 'pub_1a2d'), { name: 'Fake' }));
  await assertSucceeds(getDoc(doc(env.unauthenticatedContext().firestore(), 'providerPublic', 'pub_1a2b')));
});

test('providerApplications: a person reads only their own', async () => {
  await assertSucceeds(getDocs(query(collection(db(CLIENT), 'providerApplications'), where('email', '==', CLIENT))));
  await assertFails(getDocs(query(collection(db(CLIENT), 'providerApplications'), where('email', '==', OTHER))));
});
