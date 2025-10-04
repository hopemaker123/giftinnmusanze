// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getMessaging } from "firebase/messaging";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB--SKRC5_HP4_vUnstiktyFcnD4smaVQs",
  authDomain: "gift-inn.firebaseapp.com",
  projectId: "gift-inn",
  storageBucket: "gift-inn.appspot.com",
  messagingSenderId: "835054966745",
  appId: "1:835054966745:web:ab4bedaa71a6a6f9daebc8",
  measurementId: "G-35WL0NMZQG"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Get a messaging instance
const messaging = (typeof window !== 'undefined') ? getMessaging(app) : null;


export { app, auth, db, storage, messaging };

    