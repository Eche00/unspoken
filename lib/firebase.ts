import { initializeApp, getApps, getApp } from "firebase/app";

import { getAuth } from "firebase/auth";

import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC0b2BS_3Ma4GvOKADhMFsyfVF1nZomPrk",
  authDomain: "unspoken-69fd5.firebaseapp.com",
  projectId: "unspoken-69fd5",
  storageBucket: "unspoken-69fd5.firebasestorage.app",
  messagingSenderId: "52471346043",
  appId: "1:52471346043:web:73d179ef0d89cd306503de",
  measurementId: "G-8CJLKBL9KK",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
export { app, auth, db };
