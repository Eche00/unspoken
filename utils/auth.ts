"use client";

import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { generatePhrase, normalizePhrase, deriveCredentials, WORD_COUNT } from "./secretPhrase";

interface CreateAccountInput {
  username: string;
  bio?: string;
  photo?: string;
}

export async function checkUsernameAvailable(username: string) {
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return false;
  const snap = await getDoc(doc(db, "usernames", username));
  return !snap.exists();
}

export async function createUnspknAccount(data: CreateAccountInput) {
  const username = data.username.trim().toLowerCase();
  const bio = data.bio?.trim() || "";
  const photo = data.photo?.trim() || "";
  if (photo && !photo.startsWith("https://res.cloudinary.com/")) throw new Error("Invalid profile photo.");

  if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new Error("Username must be 3–20 characters and contain only letters, numbers or underscores.");
  if (bio.length > 160) throw new Error("Your bio cannot exceed 160 characters.");

  const takenMsg = "This username is already taken. Please choose another.";
  const nameRef = doc(db, "usernames", username);

  if ((await getDoc(nameRef)).exists()) throw new Error(takenMsg);

  const phrase = generatePhrase().join(" ");
  const { email, password } = await deriveCredentials(phrase);

  let cred;
  try {
    cred = await createUserWithEmailAndPassword(auth, email, password);
  } catch (e: any) {
    if (e.code === "auth/too-many-requests") throw new Error("Too many attempts. Please try again later.");
    throw new Error("Unable to create your account. Please try again.");
  }

  const uid = cred.user.uid;
  try {
    await runTransaction(db, async (tx) => {
      if ((await tx.get(nameRef)).exists()) throw new Error("USERNAME_TAKEN");
      tx.set(nameRef, { uid });
      tx.set(doc(db, "users", uid), { username, bio, photo, createdAt: serverTimestamp() });
    });
  } catch (e: any) {
    // roll back the auth user so no orphan account is left behind
    await cred.user.delete().catch(() => {});
    if (e.message === "USERNAME_TAKEN") throw new Error(takenMsg);
    throw new Error("Unable to create your account. Please try again.");
  }

  return { success: true, username, phrase };
}

export async function signInWithSecretPhrase(phrase: string) {
  const normalized = normalizePhrase(phrase);
  if (normalized.split(" ").length !== WORD_COUNT) throw new Error(`Please enter all ${WORD_COUNT} words of your secret phrase.`);

  try {
    const { email, password } = await deriveCredentials(normalized);
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, uid: cred.user.uid };
  } catch (e: any) {
    if (e.code === "auth/too-many-requests") throw new Error("Too many attempts. Please try again later.");
    throw new Error("Invalid secret phrase. Please check your words.");
  }
}

export async function signOutUser() {
  await signOut(auth);
}

export function getCurrentUser(): User | null {
  return auth.currentUser;
}

export function listenToAuthChanges(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
