import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { db, auth } from './firebase';

export type UserProfile = {
  uid: string;
  email: string;
  displayName: string;
  phone: string;
  photoKey: string;
  createdAt?: unknown;
  updatedAt?: unknown;
};

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const profileRef = doc(db, 'users', uid);
  const snapshot = await getDoc(profileRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data() as UserProfile;
}

export async function saveUserProfile(data: {
  uid: string;
  email: string;
  displayName: string;
  phone: string;
  photoKey: string;
}): Promise<void> {
  const profileRef = doc(db, 'users', data.uid);
  const existing = await getDoc(profileRef);

  if (!existing.exists()) {
    await setDoc(profileRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    await updateDoc(profileRef, {
      email: data.email,
      displayName: data.displayName,
      phone: data.phone,
      photoKey: data.photoKey,
      updatedAt: serverTimestamp(),
    });
  }

  if (auth.currentUser) {
    await updateProfile(auth.currentUser, {
      displayName: data.displayName || null,
    });
  }
}