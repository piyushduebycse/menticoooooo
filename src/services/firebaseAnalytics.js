import { getAnalytics, isSupported } from 'firebase/analytics';
import { getFirebaseApp } from './firebaseApp';

export async function startAnalytics() {
  if (await isSupported()) getAnalytics(getFirebaseApp());
}
