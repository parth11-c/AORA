import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyD3RzS_W1DKo9XKcKQHiwSABaso5neuUhs",
  authDomain: "aoros-d6f8f.firebaseapp.com",
  projectId: "aoros-d6f8f",
  storageBucket: "aoros-d6f8f.firebasestorage.app",
  messagingSenderId: "842964252588",
  appId: "1:842964252588:web:6ed7e0cb865336298eec09",
  measurementId: "G-Q10059KBPZ"
};

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// Firebase Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Analytics (safely initialized if supported in browser environment)
export const analyticsPromise = isSupported()
  .then((supported) => (supported ? getAnalytics(app) : null))
  .catch(() => null);
