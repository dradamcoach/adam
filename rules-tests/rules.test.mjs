import { readFileSync } from 'node:fs';
import { before, after, beforeEach, test } from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection } from 'firebase/firestore';

const CLIENT = 'client@test.com';
const OTHER = 'other@test.com';
const COACH = 'coach@test.com';
const STRANGER = 'stranger@test.com';
const COMPANY = 'gym@test.com';

let env;

function db(addr, verified) {
  return env.authenticatedContext(addr.replace('@', '-'), {
    email: addr,
    email_verified: verified !== false
  }).firestore();
}

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-adam',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') }
  });
});

after(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const ad = ctx.firestore();
    await setDoc(doc(ad, 'providers', COACH), { name: 'Coach', specialty: 'coach', specialties: ['coach'], isAdminTeam: false });
    await setDoc(doc(ad, 'companies', COMPANY), { name: 'TEST Gym', active: true, email: COMPANY });
    await setDoc(doc(ad, 'clients', CLIENT), { name: 'TEST Client', coachEmail: '', teamEmails: [], onboarded: true });
    await setDoc(doc(ad, 'clients', OTHER), { name: 'Other', coachEmail: COACH, teamEmails: [COACH], onboarded: true });
    await setDoc(doc(ad, 'progress', OTHER), { weight: 70 });
    await setDoc(doc(ad, 'plans', 'price_1'), { kind: 'price', nameEn: 'Month', price: 100, active: true });
    await setDoc(doc(ad, 'plans', 'secret_plan'), { kind: 'program', ownerKind: 'client', clientEmail: OTHER, sessions: { a: 1 }, viewers: [OTHER] });
    await setDoc(doc(ad, 'classes', 'class_1'), { name: 'CrossFit', members: [OTHER], memberCount: 1 });
    await setDoc(doc(ad, 'classPublic', 'class_1'), { name: 'CrossFit', memberCount: 1, capacity: 10 });
    await setDoc(doc(ad, 'providerPublic', 'pub_abc'), { name: 'Coach', specialty: 'coach', specialties: ['coach'] });
    await setDoc(doc(ad, 'providerPublic', COACH), { name: 'Coach', specialty: 'coach' });
    await setDoc(doc(ad, 'myExercises', 'ex1'), { name: 'Squat', notes: 'Keep the chest up' });
  });
});

test('F01 a client cannot read someone else\'s training plan', async () => {
  const c = db(CLIENT);
  await assertFails(getDoc(doc(c, 'plans', 'secret_plan')));
  await assertSucceeds(getDoc(doc(c, 'plans', 'price_1')));
});

test('a client cannot read another client progress log', async () => {
  await assertFails(getDoc(doc(db(CLIENT), 'progress', OTHER)));
  await assertSucceeds(getDoc(doc(db(OTHER), 'progress', OTHER)));
});

test('F03 public cards are not addressed by email', async () => {
  const anon = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(anon, 'providerPublic', COACH)));
  await assertSucceeds(getDoc(doc(anon, 'providerPublic', 'pub_abc')));
  await assertFails(setDoc(doc(db(COACH), 'providerPublic', 'pub_abc'), { name: 'Coach', email: COACH }));
});

test('F04 a client cannot assign a coach who is not a provider', async () => {
  const ref = doc(db(CLIENT), 'clients', CLIENT);
  await assertFails(updateDoc(ref, { coachEmail: STRANGER }));
  await assertSucceeds(updateDoc(ref, { coachEmail: COACH }));
});

test('a client cannot clear an admin ban flag', async () => {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await updateDoc(doc(ctx.firestore(), 'clients', CLIENT), { accessOverride: { blocked: true } });
  });
  await assertFails(updateDoc(doc(db(CLIENT), 'clients', CLIENT), { accessOverride: { blocked: false } }));
});

test('a coach can create only their own class and a client cannot overfill it', async () => {
  await assertSucceeds(setDoc(doc(db(COACH), 'classes', 'class_new'), {
    name: 'TEST class', coachEmail: COACH, capacity: 2, status: 'open'
  }));
  await assertFails(setDoc(doc(db(COACH), 'classes', 'class_bad'), {
    name: 'TEST', coachEmail: CLIENT, capacity: 2
  }));
  await assertSucceeds(setDoc(doc(db(COACH), 'classPublic', 'class_new'), {
    name: 'TEST class', capacity: 2, memberCount: 0, status: 'open'
  }));
  await assertSucceeds(setDoc(doc(db(CLIENT), 'classes', 'class_new', 'members', CLIENT), { email: CLIENT }));
  await assertSucceeds(updateDoc(doc(db(CLIENT), 'classPublic', 'class_new'), { memberCount: 1 }));
  await assertFails(updateDoc(doc(db(CLIENT), 'classPublic', 'class_new'), { name: 'changed' }));
  await assertFails(updateDoc(doc(db(CLIENT), 'classPublic', 'class_new'), { memberCount: 9 }));
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'classPublic', 'class_full'), { name: 'Full', capacity: 1, memberCount: 1, status: 'open' });
  });
  await assertFails(setDoc(doc(db(CLIENT), 'classes', 'class_full', 'members', CLIENT), { email: CLIENT }));
  await assertSucceeds(updateDoc(doc(db(COACH), 'classes', 'class_1'), { name: 'CrossFit' }));
});

test('F08 a client cannot read the class roster document', async () => {
  await assertFails(getDoc(doc(db(CLIENT), 'classes', 'class_1')));
  await assertSucceeds(getDoc(doc(db(CLIENT), 'classPublic', 'class_1')));
  await assertSucceeds(getDoc(doc(db(COACH), 'classes', 'class_1')));
});

test('F18 a client can open and delete a DM with a real provider only', async () => {
  const id = CLIENT + '__' + COACH;
  const ref = doc(db(CLIENT), 'dms', id);
  await assertSucceeds(setDoc(ref, { clientEmail: CLIENT, providerEmail: COACH }));
  await assertFails(setDoc(doc(db(CLIENT), 'dms', CLIENT + '__' + STRANGER), { clientEmail: CLIENT, providerEmail: STRANGER }));
  await assertSucceeds(deleteDoc(ref));
});

test('F29 shared exercise notes cannot contain an email', async () => {
  await assertFails(setDoc(doc(db(COACH), 'myExercises', 'ex2'), { name: 'Press', notes: 'mail ' + CLIENT }));
  await assertSucceeds(setDoc(doc(db(COACH), 'myExercises', 'ex3'), { name: 'Press', notes: 'Brace the trunk' }));
  await assertSucceeds(getDoc(doc(db(CLIENT), 'myExercises', 'ex1')));
});

test('F05 a company can write its own product and a client cannot create a company', async () => {
  await assertSucceeds(setDoc(doc(db(COMPANY), 'companyProducts', 'p1'), {
    companyEmail: COMPANY, name: 'Shirt', price: 10, active: true
  }));
  await assertFails(setDoc(doc(db(CLIENT), 'companies', CLIENT), { name: 'Nope', active: true }));
  await assertFails(updateDoc(doc(db(COMPANY), 'companies', COMPANY), { active: false }));
});

test('an assigned coach can read their client and not a random one', async () => {
  await assertSucceeds(getDoc(doc(db(COACH), 'clients', OTHER)));
  await assertFails(getDoc(doc(db(COACH), 'clients', CLIENT)));
});

test('notifications can be written with from = caller, and users are private', async () => {
  await assertSucceeds(addDoc(collection(db(COACH), 'notifications'), { to: CLIENT, from: COACH, type: 'chat', text: { ar: { t: 'a', b: 'b' } }, read: false }));
  await assertFails(getDoc(doc(db(CLIENT), 'users', 'nope')));
});
