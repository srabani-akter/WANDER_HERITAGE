// =========================================================
// firebase.js — starts Firebase using values from .env
// (VITE_FIREBASE_*). If .env is missing, Firebase stays OFF
// and the site keeps using its local demo data.
// =========================================================
import { initializeApp } from 'firebase/app';
import { initializeFirestore } from 'firebase/firestore';
import {
  getAuth, onAuthStateChanged, signInAnonymously,
  signInWithEmailAndPassword, signOut,
} from 'firebase/auth';

const env = import.meta.env || {};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

// true only when all 6 values are present in .env
export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean);

const NOT_CONFIGURED = 'Firebase is not configured. Check the VITE_FIREBASE_* values in .env.';

export const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
// ignoreUndefinedProperties: skip empty fields instead of failing
export const db = app ? initializeFirestore(app, { ignoreUndefinedProperties: true }) : null;
export const auth = app ? getAuth(app) : null;

let pending = null;

/**
 * Makes sure this browser is signed in. Visitors get an invisible
 * anonymous account; an admin who signed in with email keeps that.
 * Resolves with the Firebase user (user.uid is the ID the rules check).
 */
export function whenSignedIn() {
  if (!auth) return Promise.reject(new Error(NOT_CONFIGURED));
  if (auth.currentUser) return Promise.resolve(auth.currentUser);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      let triedAnonymous = false;
      let stop = () => {};
      stop = onAuthStateChanged(auth, (user) => {
        if (user) { stop(); pending = null; resolve(user); return; }
        if (triedAnonymous) return;
        triedAnonymous = true;
        signInAnonymously(auth).catch((err) => { stop(); pending = null; reject(err); });
      });
    });
  }
  return pending;
}

/** Admin only: sign in with the email/password user made in the console. */
export async function signInAdmin(email, password) {
  if (!auth) throw new Error(NOT_CONFIGURED);
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

/** Admin only: sign out, then continue as an anonymous visitor. */
export async function signOutAdmin() {
  if (!auth) return;
  await signOut(auth);
  return whenSignedIn();
}
