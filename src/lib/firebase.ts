import { initializeApp, getApps, getApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"

// Firebase web config is public by design – access is controlled by the
// security rules in firestore.rules and storage.rules.
const firebaseConfig = {
  apiKey: "AIzaSyAKpCNfhSlDexXa6Uhrqx0Aw2bos9Pptkw",
  authDomain: "the-mecca-gym.firebaseapp.com",
  projectId: "the-mecca-gym",
  storageBucket: "the-mecca-gym.firebasestorage.app",
  messagingSenderId: "954774119042",
  appId: "1:954774119042:web:0b312085ac4272b6de0a9b",
}

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
