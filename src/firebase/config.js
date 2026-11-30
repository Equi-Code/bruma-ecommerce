
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyAQ-19g8-1COg_pDIB3PTym7RSijFTaV3E",
    authDomain: "bruma-ecommerce-react.firebaseapp.com",
    projectId: "bruma-ecommerce-react",
    storageBucket: "bruma-ecommerce-react.firebasestorage.app",
    messagingSenderId: "931530724005",
    appId: "1:931530724005:web:40145fc37c3d02e5e9334c"
};

// Inicializamos Firebase
const app = initializeApp(firebaseConfig);

// Servicios disponibles
export const db = getFirestore(app);
export const auth = getAuth(app);

