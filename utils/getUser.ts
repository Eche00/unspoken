"use client";

import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export interface UnspknUser {
  uid: string;
  username: string;
  bio: string;
  photoURL: string | null;
}

export async function getUser(): Promise<UnspknUser | null> {
  try {
    const firebaseUser: User | null =
      auth.currentUser ??
      (await new Promise<User | null>((resolve, reject) => {
        const unsubscribe = onAuthStateChanged(
          auth,
          (user) => {
            unsubscribe();
            resolve(user);
          },
          (error) => {
            unsubscribe();
            reject(error);
          },
        );
      }));

    if (!firebaseUser) return null;

    const userRef = doc(db, "users", firebaseUser.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      throw new Error("User profile not found.");
    }

    const userData = userSnap.data();

    if (!userData.username) {
      throw new Error("Your account does not have a username.");
    }

    return { uid: firebaseUser.uid, username: userData.username, bio: userData.bio || "", photoURL: userData.photo || userData.photoURL || userData.avatarUrl || userData.avatar || firebaseUser.photoURL || null };
  } catch (error) {
    console.error("Unable to retrieve user:", error);
    throw error;
  }
}
