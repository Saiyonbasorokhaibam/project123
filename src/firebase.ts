import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyCYWBq6UBoWtl70Nhzu5iQnom5whk_x5us",
    authDomain: "perfectfx-egobull-academy.firebaseapp.com",
    projectId: "perfectfx-egobull-academy",
    storageBucket: "perfectfx-egobull-academy.firebasestorage.app",
    messagingSenderId: "466549237962",
    appId: "1:466549237962:web:4ca7f024789b6b8ca22c33",
    measurementId: "G-6SW030F9P1"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
