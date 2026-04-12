import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCSOWkzDskE_lk3OCFChOEcyqNS05kk958",
  authDomain: "soverenuploads.firebaseapp.com",
  projectId: "soverenuploads",
  storageBucket: "soverenuploads.firebasestorage.app",
  messagingSenderId: "462241765113",
  appId: "1:462241765113:web:a053fac02f38e5c986b428",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };