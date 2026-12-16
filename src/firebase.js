import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDuicoNNoA785p5cYSSP07pHSHzF6o9V0M',
  authDomain: 'research-b930d.firebaseapp.com',
  projectId: 'research-b930d',
  storageBucket: 'research-b930d.firebasestorage.app',
  messagingSenderId: '419216317028',
  appId: '1:419216317028:web:7ca5d6faaa71137c031d71',
  measurementId: 'G-7C1F23MYVJ',
};

export const ADMIN_EMAIL = 'warmcomfortforyou@gmail.com';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
