import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

const metaEnv = ((import.meta as any) || {}).env || {};

const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || 'AIzaSyDemoPlaceholderKeyForCellStore2026',
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || 'cell-fashion-bd.firebaseapp.com',
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || 'cell-fashion-bd',
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || 'cell-fashion-bd.appspot.com',
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || '1234567890',
  appId: metaEnv.VITE_FIREBASE_APP_ID || '1:1234567890:web:abcdef123456',
};

let app: FirebaseApp;
let auth: Auth | null = null;
let db: Firestore | null = null;

try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (err) {
  console.warn('Firebase initialized in fallback/hybrid mode:', err);
}

export { app, auth, db };
