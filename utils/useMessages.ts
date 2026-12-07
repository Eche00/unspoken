"use client";

import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, Timestamp, updateDoc, where, type Unsubscribe } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export type MessageStatus = "unread" | "read";

export type Message = { id: string; status: MessageStatus; text: string; time: string; createdAt: Date | null };

function formatTime(date: Date | null): string {
  // createdAt is null for a moment right after a write (pending server timestamp)
  if (!date) return "Just now";

  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);

  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (hours < 48) return "Yesterday";

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function useMessages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribeSnapshot: Unsubscribe | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      // clean up any previous listener (e.g. user switched accounts)
      unsubscribeSnapshot?.();
      unsubscribeSnapshot = null;

      if (!user) {
        setMessages([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      const q = query(collection(db, "messages"), where("recipientUid", "==", user.uid), orderBy("createdAt", "desc"));

      unsubscribeSnapshot = onSnapshot(
        q,
        (snapshot) => {
          setMessages(
            snapshot.docs.map((d) => {
              const data = d.data();
              const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;

              return { id: d.id, status: data.read ? "read" : "unread", text: data.message ?? "", time: formatTime(createdAt), createdAt } satisfies Message;
            }),
          );
          setLoading(false);
        },
        (err) => {
          console.error("Failed to load messages:", err);
          setError("Unable to load your messages. Please try again.");
          setLoading(false);
        },
      );
    });

    return () => {
      unsubscribeAuth();
      unsubscribeSnapshot?.();
    };
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    try {
      await updateDoc(doc(db, "messages", id), { read: true });
    } catch (err) {
      console.error("Failed to mark message as read:", err);
    }
  }, []);

  const removeMessage = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, "messages", id));
    } catch (err) {
      console.error("Failed to delete message:", err);
    }
  }, []);

  return { messages, loading, error, markAsRead, removeMessage };
}
