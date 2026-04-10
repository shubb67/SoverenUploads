import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp, getApp, getApps } from 'firebase/app';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyCSOWkzDskE_lk3OCFChOEcyqNS05kk958',
  authDomain: 'soverenuploads.firebaseapp.com',
  projectId: 'soverenuploads',
  storageBucket: 'soverenuploads.firebasestorage.app',
  messagingSenderId: '462241765113',
  appId: '1:462241765113:web:a053fac02f38e5c986b428',
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createReactNativeAuth() {
  return initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

export const auth = (() => {
  try {
    return getAuth(app);
  } catch {
    return createReactNativeAuth();
  }
})();
