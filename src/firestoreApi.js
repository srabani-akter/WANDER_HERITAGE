// =========================================================
// firestoreApi.js — all Firestore reads and writes in one place.
// Collections: hotels, communityPosts, users.
// Every watchX() function is REALTIME (onSnapshot) and returns
// a stop() function.
// =========================================================
import {
  collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, deleteDoc,
  onSnapshot, query, where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured, whenSignedIn, signInAdmin, signOutAdmin } from './firebase.js';

export { isFirebaseConfigured, whenSignedIn, signInAdmin, signOutAdmin };

const HOTELS = 'hotels';
const POSTS = 'communityPosts';
const USERS = 'users';

function database() {
  if (!db) throw new Error('Firebase is not configured. Check your .env file.');
  return db;
}
const withId = (snap) => ({ id: snap.id, ...snap.data() });
const byName = (a, b) => String(a.name || '').localeCompare(String(b.name || ''));
const timeOf = (p) => p.createdAtMs || Date.parse(p.createdAt) || 0;
const byNewest = (a, b) => timeOf(b) - timeOf(a);

// ---------------- HOTELS (everyone reads, only admin writes) ----------------
export async function listHotels() {
  const snap = await getDocs(collection(database(), HOTELS));
  return snap.docs.map(withId).sort(byName);
}

export async function getHotel(id) {
  const snap = await getDoc(doc(database(), HOTELS, id));
  return snap.exists() ? withId(snap) : null;
}

/** Add a hotel. If hotel.id is given it is used as the document ID. */
export async function addHotel(hotel) {
  await whenSignedIn();
  const { id, ...data } = hotel;
  if (id) {
    await setDoc(doc(database(), HOTELS, id), data);
    return id;
  }
  const ref = await addDoc(collection(database(), HOTELS), data);
  return ref.id;
}

export async function updateHotel(id, changes) {
  await whenSignedIn();
  await updateDoc(doc(database(), HOTELS, id), changes);
}

export async function deleteHotel(id) {
  await whenSignedIn();
  await deleteDoc(doc(database(), HOTELS, id));
}

/** REALTIME: calls onChange(hotels) now and after every change. */
export function watchHotels(onChange, onError) {
  return onSnapshot(
    collection(database(), HOTELS),
    (snap) => onChange(snap.docs.map(withId).sort(byName)),
    onError,
  );
}

// ---------------- COMMUNITY POSTS ----------------
/** New posts always start as 'Pending' and belong to this browser's user. */
export async function addCommunityPost(post) {
  const user = await whenSignedIn();
  const now = new Date();
  const record = {
    likes: 0,
    comments: [],
    ...post,
    status: 'Pending',
    ownerUid: user.uid,
    createdAt: now.toISOString().slice(0, 10), // same format the page already shows
    createdAtMs: now.getTime(),                // used for sorting
  };
  const ref = await addDoc(collection(database(), POSTS), record);
  return { id: ref.id, ...record };
}

export async function updateCommunityPost(id, changes) {
  await whenSignedIn();
  await updateDoc(doc(database(), POSTS, id), changes);
}

/** Admin: status is 'Approved' or 'Rejected'. */
export function setCommunityPostStatus(id, status) {
  return updateCommunityPost(id, { status, moderatedAtMs: Date.now() });
}

/** Admin: create or overwrite a post with a fixed ID (used by the seed page). */
export async function setCommunityPost(id, data) {
  await whenSignedIn();
  await setDoc(doc(database(), POSTS, id), data);
}

export async function deleteCommunityPost(id) {
  await whenSignedIn();
  await deleteDoc(doc(database(), POSTS, id));
}

export async function listApprovedPosts() {
  const q = query(collection(database(), POSTS), where('status', '==', 'Approved'));
  const snap = await getDocs(q);
  return snap.docs.map(withId).sort(byNewest);
}

/**
 * REALTIME feed for visitors: all Approved posts
 * + this visitor's own posts (so they can see their Pending ones).
 */
export function watchCommunityFeed(onChange, onError) {
  let approved = [];
  let mine = [];
  let stopMine = () => {};
  let stopped = false;

  const emit = () => {
    const all = new Map();
    [...approved, ...mine].forEach((p) => all.set(p.id, p));
    onChange([...all.values()].sort(byNewest));
  };

  const stopApproved = onSnapshot(
    query(collection(database(), POSTS), where('status', '==', 'Approved')),
    (snap) => { approved = snap.docs.map(withId); emit(); },
    onError,
  );

  whenSignedIn()
    .then((user) => {
      if (stopped) return;
      stopMine = onSnapshot(
        query(collection(database(), POSTS), where('ownerUid', '==', user.uid)),
        (snap) => { mine = snap.docs.map(withId); emit(); },
        onError,
      );
    })
    .catch((err) => onError && onError(err));

  return () => { stopped = true; stopApproved(); stopMine(); };
}

/** REALTIME, admin only (the rules block everyone else): every post. */
export function watchAllCommunityPosts(onChange, onError) {
  return onSnapshot(
    collection(database(), POSTS),
    (snap) => onChange(snap.docs.map(withId).sort(byNewest)),
    onError,
  );
}

// ---------------- USERS (each person sees only their own profile) ----------------
/** Create or update this browser user's profile (name, email, role). */
export async function saveUserProfile({ name = '', email = '', role = 'traveler' } = {}) {
  const user = await whenSignedIn();
  await setDoc(
    doc(database(), USERS, user.uid),
    {
      name: String(name).slice(0, 100),
      email: String(email).trim().toLowerCase().slice(0, 200),
      role: String(role).slice(0, 30),
      updatedAtMs: Date.now(),
    },
    { merge: true },
  );
  return user.uid;
}

export async function getMyProfile() {
  const user = await whenSignedIn();
  const snap = await getDoc(doc(database(), USERS, user.uid));
  return snap.exists() ? withId(snap) : null;
}

export async function deleteMyProfile() {
  const user = await whenSignedIn();
  await deleteDoc(doc(database(), USERS, user.uid));
}

/** Admin only: list every user profile. */
export async function listUsers() {
  const snap = await getDocs(collection(database(), USERS));
  return snap.docs.map(withId).sort(byName);
}
