import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBjgxv0A29NqMxPG-OAuSpgqN5sTgzs_ds",
  authDomain: "soundscape-cc72d.firebaseapp.com",
  projectId: "soundscape-cc72d",
  storageBucket: "soundscape-cc72d.firebasestorage.app",
  messagingSenderId: "549830752533",
  appId: "1:549830752533:web:240260c0d06fe07bc5d11c"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);