// Firebase v10+ Modular SDK (tree-shakeable; zero legacy firebase.auth() v8 namespaces).
// When VITE_FIREBASE_API_KEY is unset, falls back cleanly to local dev-auth mode.
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId,
);

let authInstance = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  authInstance = getAuth(app);
  googleProvider = new GoogleAuthProvider();
}

export async function signInWithGoogle() {
  if (!authInstance || !googleProvider) {
    throw new Error('Firebase client keys are not configured. Use Local Dev Sign-In instead.');
  }
  const cred = await signInWithPopup(authInstance, googleProvider);
  const token = await cred.user.getIdToken();
  return {
    token,
    user: {
      uid: cred.user.uid,
      name: cred.user.displayName || cred.user.email || 'Google User',
      email: cred.user.email,
      provider: 'firebase',
    },
  };
}

export async function signOutFirebase() {
  if (authInstance) await signOut(authInstance);
}
