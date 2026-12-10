"use client";

import { auth, db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

export async function getAdminData() {
  const currentUser = auth.currentUser;

  if (!currentUser) throw new Error("You must be logged in.");

  const [usersSnapshot, messagesSnapshot] = await Promise.all([getDocs(collection(db, "users")), getDocs(query(collection(db, "messages"), orderBy("createdAt", "desc")))]);

  // all users
  const users = usersSnapshot.docs.map((document) => ({ uid: document.id, ...document.data() }));

  // all messages
  const messages = messagesSnapshot.docs.map((document) => ({ id: document.id, ...document.data() }));

  // all profile images
  const images = users.filter((user: any) => user.photo).map((user: any) => ({ uid: user.uid, username: user.username, photo: user.photo }));

  // platform statistics
  const overview = {
    totalUsers: users.length,
    totalMessages: messages.length,
    totalImages: images.length,
    unreadMessages: messages.filter((message: any) => !message.read).length,
    readMessages: messages.filter((message: any) => message.read).length,
  };

  return { success: true, overview, users, messages, images };
}

// get a single user's messages
export async function getUserMessages(uid: string) {
  const snapshot = await getDocs(query(collection(db, "messages"), orderBy("createdAt", "desc")));

  return snapshot.docs.map((document) => ({ id: document.id, ...document.data() })).filter((message: any) => message.recipientUid === uid);
}

// get a single user
export async function getUserById(uid: string) {
  const { getDoc, doc } = await import("firebase/firestore");
  const snapshot = await getDoc(doc(db, "users", uid));

  if (!snapshot.exists()) return null;

  return { uid: snapshot.id, ...snapshot.data() };
}

// get all profile images
export async function getAllUserImages() {
  const snapshot = await getDocs(collection(db, "users"));

  return snapshot.docs.map((document) => ({ uid: document.id, username: document.data().username, photo: document.data().photo || "" })).filter((user) => user.photo);
}
