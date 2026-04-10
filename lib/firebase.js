// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCSOWkzDskE_lk3OCFChOEcyqNS05kk958",
  authDomain: "soverenuploads.firebaseapp.com",
  projectId: "soverenuploads",
  storageBucket: "soverenuploads.firebasestorage.app",
  messagingSenderId: "462241765113",
  appId: "1:462241765113:web:a053fac02f38e5c986b428"
};
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth =
  getApps().length && (() => {
    try {
      return getAuth(app);
    } catch {
      return initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    }
  })() ||
  initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });