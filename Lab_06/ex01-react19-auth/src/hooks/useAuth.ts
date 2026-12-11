import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import {
  AuthUserSchema,
  type AuthUser,
  type SignInPayload,
  type SignUpPayload,
} from '../schemas/auth';

export interface UseAuthResult {
  user: AuthUser | null;
  loading: boolean;
  subscriptionCount: number;
  mode: 'firebase' | 'local-demo';
  signIn: (payload: SignInPayload) => Promise<void>;
  signUp: (payload: SignUpPayload) => Promise<void>;
  signOut: () => Promise<void>;
}

export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [subscriptionCount, setSubscriptionCount] = useState<number>(0);
  const didMountOnce = useRef(false);

  // CRITICAL FIX (Exercise 0.1):
  // Dependency array MUST be [] — NEVER [user, username].
  // Prevents Firebase onAuthStateChanged re-subscription storms on every keystroke.
  useEffect(() => {
    if (!didMountOnce.current) {
      didMountOnce.current = true;
      setSubscriptionCount((count) => count + 1);
    }

    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      const parsed = AuthUserSchema.safeParse({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
      });

      setUser(parsed.success ? parsed.data : null);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (payload: SignUpPayload): Promise<void> => {
    if (auth) {
      const cred = await createUserWithEmailAndPassword(
        auth,
        payload.email,
        payload.password
      );
      await updateProfile(cred.user, { displayName: payload.username });
      setUser({
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: payload.username,
      });
      return;
    }

    // Local demo fallback when VITE_FIREBASE_* env vars are not yet configured
    setUser({
      uid: `demo-${crypto.randomUUID().slice(0, 8)}`,
      email: payload.email,
      displayName: payload.username,
    });
  }, []);

  const signIn = useCallback(async (payload: SignInPayload): Promise<void> => {
    if (auth) {
      await signInWithEmailAndPassword(auth, payload.email, payload.password);
      return;
    }

    setUser({
      uid: `demo-${crypto.randomUUID().slice(0, 8)}`,
      email: payload.email,
      displayName: payload.email.split('@')[0] ?? 'User',
    });
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    if (auth) {
      await firebaseSignOut(auth);
      return;
    }
    setUser(null);
  }, []);

  return {
    user,
    loading,
    subscriptionCount,
    mode: isFirebaseConfigured ? 'firebase' : 'local-demo',
    signIn,
    signUp,
    signOut,
  };
}
