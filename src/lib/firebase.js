import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithCustomToken } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getDatabase } from 'firebase/database';
import userApi from '@/utils/userAxiosInstance';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const storage = getStorage(app);
export const db = getDatabase(app);

let authInitialized = false;
let authPromise = null;

// Signs in to Firebase with a custom token from the API. The customer is authenticated by the
// HttpOnly cookie session; `userToken` is no longer used and is kept for existing callers.
export const initializeFirebaseAuth = async (userToken) => {
  if (authInitialized && auth.currentUser) return true;
  if (authPromise) return authPromise;

  authPromise = (async () => {
    try {
      const data = await userApi.get('/user/firebase/token');
      const firebaseToken = data?.token || data?.data?.token;
      
      if (!firebaseToken) return false;
      
      await signInWithCustomToken(auth, firebaseToken);
      authInitialized = true;
      return true;
    } catch (error) {
      authInitialized = false;
      return false;
    } finally {
      authPromise = null;
    }
  })();

  return authPromise;
};

export const signOutFirebase = async () => {
  try {
    await auth.signOut();
    authInitialized = false;
  } catch (error) {
    // Silent fail
  }
};

export default app;