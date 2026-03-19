// js/firebase.js

import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, enableIndexedDbPersistence } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
// import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyBiUIVQ56dsKRKCy4EjH-dbXafgB0B24VQ",
  authDomain: "habit-tracker-pro-d8ed4.firebaseapp.com",
  projectId: "habit-tracker-pro-d8ed4",
  storageBucket: "habit-tracker-pro-d8ed4.firebasestorage.app",
  messagingSenderId: "553812934904",
  appId: "1:553812934904:web:670994364e8907845f7b0d",
  measurementId: "G-MBJSMVRD3G"
};

/* Initialize Firebase safely */
let app;

try {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
} catch (e) {
  console.error("Firebase initialization failed:", e);
  throw e;
}

/* Auth */
export const auth = getAuth(app);

setPersistence(auth, browserLocalPersistence).catch(e => {
  console.warn("Auth persistence error:", e);
});

/* Firestore */
export const db = getFirestore(app);

enableIndexedDbPersistence(db).catch(err => {
  console.warn("Offline persistence failed:", err);
});

/* Optional Analytics */
// const analytics = getAnalytics(app);
