// hooks/firebase.config.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBNA_StykyEvFiVB561PUjBAwyVkAmYAWE",
  authDomain: "themoviedbskinfa.firebaseapp.com",
  projectId: "themoviedbskinfa",
  storageBucket: "themoviedbskinfa.firebasestorage.app",
  messagingSenderId: "141977463020",
  appId: "1:141977463020:web:33cb252db83466a8959dc9",
  measurementId: "G-QVB60EQ6PS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Analytics only if running in browser environment
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

// Auth instance
export const auth = getAuth(app);
export { app, analytics };
