import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAyvRMLfiZ0XUEVrfrSHHjmr2h0kDvnoP4",
  authDomain: "retro-card-arena.firebaseapp.com",
  projectId: "retro-card-arena",
  storageBucket: "retro-card-arena.firebasestorage.app",
  messagingSenderId: "766946121327",
  appId: "1:766946121327:web:59f66e85c09d3dde8b1f9a",
  measurementId: "G-G04LZ4P76V"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
