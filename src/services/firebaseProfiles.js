import { getFirestore, doc, setDoc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseApp } from './firebaseApp';

const db = getFirestore(getFirebaseApp());
const pendingProfiles = new Map();

// Google sign-in and the auth observer may request the same profile together.
// Only share in-flight reads. Subsequent checks must see updated entitlements.
export function readProfile(uid) {
  if (!pendingProfiles.has(uid)) {
    const read = getDoc(doc(db, 'users', uid)).finally(() => pendingProfiles.delete(uid));
    pendingProfiles.set(uid, read);
  }
  return pendingProfiles.get(uid);
}

export function createProfile(uid, data) {
  return setDoc(doc(db, 'users', uid), { ...data, createdAt: serverTimestamp() });
}

export function createTicket(ticket) {
  return addDoc(collection(db, 'support_tickets'), { ...ticket, createdAt: serverTimestamp() });
}
