import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBsOXM5QgzxdZ5oGnH73Mz5zJGbCKkBQkQ",
  authDomain: "duolove-a9025.firebaseapp.com",
  projectId: "duolove-a9025",
  storageBucket: "duolove-a9025.firebasestorage.app",
  messagingSenderId: "869262905209",
  appId: "1:869262905209:web:1c74ebf5104517bcd8a9a8",
  measurementId: "G-HN0FZPV1FR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
