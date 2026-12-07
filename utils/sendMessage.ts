"use client";

import { db } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

interface SendMessageInput {
  recipientUid: string;
  recipientUsername: string;
  message: string;
}

export async function sendMessege({ recipientUid, recipientUsername, message }: SendMessageInput): Promise<{ success: true; messageId: string }> {
  const trimmedMessage = message.trim();
  const username = recipientUsername.trim().toLowerCase();

  if (!recipientUid || !username) {
    throw new Error("Invalid recipient.");
  }

  if (!trimmedMessage) {
    throw new Error("Please enter a message.");
  }

  if (trimmedMessage.length > 300) {
    throw new Error("Your message cannot exceed 300 characters.");
  }

  try {
    const messageRef = await addDoc(collection(db, "messages"), { recipientUid, recipientUsername: username, message: trimmedMessage, createdAt: serverTimestamp(), read: false });

    return { success: true, messageId: messageRef.id };
  } catch (error) {
    console.error("Failed to send anonymous message:", error);
    throw new Error("Unable to send your message. Please try again.");
  }
}
