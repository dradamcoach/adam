// Tests for the blocks added on top of PR #3: collections the live site
// already uses that the PR #3 rules file left out, and squad privacy.
import { readFileSync } from 'node:fs';
import { before, after, beforeEach, test } from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, collection, query, where } from 'firebase/firestore';

const CLIENT = 'client@test.com';
const OTHER = 'other@test.com';
const COACH = 'coach@test.com';
const STRANGER = 'stranger@test.com';
const PLAYER = 'player@test.com';
const PLAYER2 = 'player2@test.com';
const ADMIN = 'dra3nany@gmail.com';

let env;
function db(addr) {
  return env.authenticatedContext(addr.replace(/[@.]/g, '-'), { email: addr, email_verified: true }).firestore();
}

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-adam-added',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') }
  });
});
after(async () => { await env.cleanup(); });

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const ad = ctx.firestore();
    await setDoc(doc(ad, 'providers', COACH), { name: 'Coach', specialty: 'coach' });
    await setDoc(doc(ad, 'clients', CLIENT), { name: 'Client', coachEmail: COACH, teamEmails: [COACH] });
    await setDoc(doc(ad, 'clients', OTHER), { name: 'Other', coachEmail: '', teamEmails: [] });
    await setDoc(doc(ad, 'wearables', CLIENT), { sessions: [] });
    await setDoc(doc(ad, 'engage', CLIENT), { xp: 10 });
    await setDoc(doc(ad, 'bonus', CLIENT), { items: [] });
    await setDoc(doc(ad, 'pub', CLIENT), { code: 'ABC', viewers: [OTHER] });
    await setDoc(doc(ad, 'friendCodes', 'ABCDEFG'), { email: CLIENT, name: 'C', createdAt: 'x' });
    await setDoc(doc(ad, 'appConfig', 'social'), { approval: false });
    await setDoc(doc(ad, 'customLib', 'ok'), { status: 'approved', author: COACH, title: 'A' });
    await setDoc(doc(ad, 'customLib', 'wait'), { status: 'pending', author: COACH, title: 'B' });
    await setDoc(doc(ad, 'testResults', 't1'), { clientEmail: CLIENT, by: COACH, value: 1 });
    await setDoc(doc(ad, 'reminders', CLIENT), { at: 'x' });
    await setDoc(doc(ad, 'squads', 'sq1'), { coachEmail: COACH, staffEmails: [], members: [PLAYER, PLAYER2] });
    await setDoc(doc(ad, 'squads', 'sq1', 'logs', 'l1'), { note: 'team' });
    await setDoc(doc(ad, 'squads', 'sq1', 'readiness', '2026-12-19__' + PLAYER), { date: '2026-12-19', email: PLAYER, wellness: 3 });
    await setDoc(doc(ad, 'squads', 'sq1', 'availability', PLAYER), { status: 'injured' });
  });
});

test('wearables: the client and their coach read, a stranger cannot; the client writes', async () => {
  await assertSucceeds(getDoc(doc(db(CLIENT), 'wearables', CLIENT)));
  await assertSucceeds(getDoc(doc(db(COACH), 'wearables', CLIENT)));
  await assertFails(getDoc(doc(db(STRANGER), 'wearables', CLIENT)));
  await assertSucceeds(setDoc(doc(db(CLIENT), 'wearables', CLIENT), { sessions: [1] }, { merge: true }));
  await assertFails(setDoc(doc(db(COACH), 'wearables', CLIENT), { sessions: [2] }, { merge: true }));
});

test('engage and bonus: own rings, admin gives bonus points', async () => {
  await assertSucceeds(setDoc(doc(db(CLIENT), 'engage', CLIENT), { xp: 20 }));
  await assertFails(setDoc(doc(db(OTHER), 'engage', CLIENT), { xp: 99 }));
  await assertSucceeds(getDoc(doc(db(ADMIN), 'engage', CLIENT)));
  await assertSucceeds(getDoc(doc(db(CLIENT), 'bonus', CLIENT)));
  await assertFails(setDoc(doc(db(CLIENT), 'bonus', CLIENT), { items: [{ xp: 1000 }] }));
  await assertSucceeds(setDoc(doc(db(ADMIN), 'bonus', CLIENT), { items: [{ xp: 10 }] }));
});

test('friends: code points to own email, summary only for listed viewers', async () => {
  await assertSucceeds(getDoc(doc(db(OTHER), 'friendCodes', 'ABCDEFG')));
  await assertSucceeds(setDoc(doc(db(OTHER), 'friendCodes', 'HJKMNPQ'), { email: OTHER, name: 'O', createdAt: 'x' }));
  await assertFails(setDoc(doc(db(OTHER), 'friendCodes', 'RSTUVWX'), { email: CLIENT, name: 'C', createdAt: 'x' }));
  await assertSucceeds(getDoc(doc(db(OTHER), 'pub', CLIENT)));
  await assertFails(getDoc(doc(db(STRANGER), 'pub', CLIENT)));
  await assertFails(setDoc(doc(db(OTHER), 'pub', CLIENT), { code: 'X' }));
  await assertSucceeds(getDoc(doc(db(CLIENT), 'appConfig', 'social')));
  await assertFails(setDoc(doc(db(CLIENT), 'appConfig', 'social'), { approval: true }));
});

test('customLib: approved items for all, pending only for author and owner', async () => {
  await assertSucceeds(getDocs(query(collection(db(CLIENT), 'customLib'), where('status', '==', 'approved'))));
  await assertFails(getDoc(doc(db(CLIENT), 'customLib', 'wait')));
  await assertSucceeds(getDoc(doc(db(COACH), 'customLib', 'wait')));
  await assertSucceeds(addDoc(collection(db(COACH), 'customLib'), { status: 'pending', author: COACH, title: 'C' }));
  await assertFails(addDoc(collection(db(COACH), 'customLib'), { status: 'approved', author: COACH, title: 'D' }));
  await assertFails(updateDoc(doc(db(COACH), 'customLib', 'wait'), { status: 'approved' }));
  await assertSucceeds(updateDoc(doc(db(ADMIN), 'customLib', 'wait'), { status: 'approved' }));
});

test('testResults: coach records for own client, client reads own', async () => {
  await assertSucceeds(getDoc(doc(db(CLIENT), 'testResults', 't1')));
  await assertFails(getDoc(doc(db(OTHER), 'testResults', 't1')));
  await assertSucceeds(addDoc(collection(db(COACH), 'testResults'), { clientEmail: CLIENT, by: COACH, value: 2 }));
  await assertFails(addDoc(collection(db(COACH), 'testResults'), { clientEmail: OTHER, by: COACH, value: 2 }));
});

test('reminders: the client can read and delete their own (account deletion)', async () => {
  await assertSucceeds(getDoc(doc(db(CLIENT), 'reminders', CLIENT)));
  await assertFails(getDoc(doc(db(OTHER), 'reminders', CLIENT)));
  await assertSucceeds(deleteDoc(doc(db(CLIENT), 'reminders', CLIENT)));
});

test('squads: players see team logs but not another player readiness or availability', async () => {
  await assertSucceeds(getDoc(doc(db(PLAYER2), 'squads', 'sq1', 'logs', 'l1')));
  await assertFails(setDoc(doc(db(PLAYER2), 'squads', 'sq1', 'logs', 'l2'), { note: 'x' }));
  await assertFails(getDoc(doc(db(PLAYER2), 'squads', 'sq1', 'readiness', '2026-12-19__' + PLAYER)));
  await assertSucceeds(getDoc(doc(db(PLAYER), 'squads', 'sq1', 'readiness', '2026-12-19__' + PLAYER)));
  await assertSucceeds(getDoc(doc(db(COACH), 'squads', 'sq1', 'readiness', '2026-12-19__' + PLAYER)));
  await assertFails(getDoc(doc(db(PLAYER2), 'squads', 'sq1', 'availability', PLAYER)));
  await assertSucceeds(getDoc(doc(db(PLAYER), 'squads', 'sq1', 'availability', PLAYER)));
  await assertSucceeds(setDoc(doc(db(PLAYER2), 'squads', 'sq1', 'readiness', '2026-12-19__' + PLAYER2), { date: '2026-12-19', email: PLAYER2, wellness: 4 }));
  await assertFails(setDoc(doc(db(PLAYER2), 'squads', 'sq1', 'availability', PLAYER2), { status: 'fit' }));
  await assertFails(getDoc(doc(db(STRANGER), 'squads', 'sq1', 'logs', 'l1')));
});

test('settings/public may keep the Apps Script url while in Apps Script mode', async () => {
  await assertSucceeds(setDoc(doc(db(ADMIN), 'settings', 'public'), { url: 'https://script.google.com/macros/s/x/exec', enabled: true }, { merge: true }));
  await assertFails(setDoc(doc(db(ADMIN), 'settings', 'public'), { secret: 'x' }, { merge: true }));
  await assertSucceeds(getDoc(doc(db(STRANGER), 'settings', 'public')));
});
