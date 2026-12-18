import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithCustomToken } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getDatabase } from 'firebase/database';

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

export const initializeFirebaseAuth = async (userToken) => {
  if (!userToken) {
    if (typeof window !== 'undefined') {
      userToken = localStorage.getItem('user_auth_token');
    }
    if (!userToken) return false;
  }
  
  if (authInitialized && auth.currentUser) return true;
  if (authPromise) return authPromise;

  authPromise = (async () => {
    try {
      const response = await fetch('https://live.atdmoney.com/api/user/firebase/token', {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${userToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) return false;

      const data = await response.json();
      const firebaseToken = data.token || data.data?.token;
      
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