import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDc-zfZuPgxw7aKQV6_F9_OINgvMpHnb2k",
  authDomain: "e-commerce-b6ca7.firebaseapp.com",
  projectId: "e-commerce-b6ca7",
  storageBucket: "e-commerce-b6ca7.firebasestorage.app",
  messagingSenderId: "717572889978",
  appId: "1:717572889978:web:254da7567606b0933ecac3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
