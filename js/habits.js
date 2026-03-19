import { db } from "./firebase.js";
import {
  collection,
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

/* HELPERS */

export function getToday() {
  return new Date().toISOString().split("T")[0];
}

export function getYesterday() {
  return new Date(Date.now() - 86400000).toISOString().split("T")[0];
}

export function getBadge(streak) {
  if (streak >= 100) return "👑 Legend";
  if (streak >= 30) return "🥇 Gold";
  if (streak >= 7) return "🥈 Silver";
  if (streak >= 3) return "🥉 Bronze";
  return "None";
}

/* ADD HABIT (ATOMIC + SCALABLE) */
export async function addHabit(uid, name) {
  if (!uid || !name) throw new Error("Invalid input");

  const cleanName = name.trim().toLowerCase();
  if (cleanName.length > 50) throw new Error("Habit name too long");

  const ref = doc(db, "users", uid, "habits", cleanName);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (snap.exists()) throw new Error("Habit already exists");

    tx.set(ref, {
      name: name.trim(),
      streak: 0,
      badge: "None",
      lastCompleted: null,
      createdAt: serverTimestamp()
    });
  });
}

/* LISTEN HABITS */
export function listenToHabits(uid, callback, onError) {
  if (!uid) throw new Error("UID required");

  const q = query(
    collection(db, "users", uid, "habits"),
    orderBy("createdAt", "asc")
  );

  return onSnapshot(
    q,
    snapshot => {
      const habits = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(habits || []);
    },
    error => {
      console.error("Habit listener error:", error);
      if (onError) onError(error);
    }
  );
}

/* MARK DONE */
export async function markHabitDone(uid, habitId) {
  if (!uid || !habitId) throw new Error("Invalid input");

  const ref = doc(db, "users", uid, "habits", habitId);

  try {
    return await runTransaction(db, async transaction => {
      const snap = await transaction.get(ref);
      if (!snap.exists()) return null;

      const data = {
        streak: 0,
        badge: "None",
        lastCompleted: null,
        ...snap.data()
      };

      const today = getToday();
      const yesterday = getYesterday();

      if (data.lastCompleted === today) {
        throw new Error("Already completed today");
      }

      const streak =
        data.lastCompleted === yesterday ? data.streak + 1 : 1;

      const badge = getBadge(streak);

      transaction.update(ref, {
        streak,
        badge,
        lastCompleted: today
      });

      return badge !== data.badge ? badge : null;
    });
  } catch (e) {
    console.error("Transaction failed:", e);
    throw e;
  }
}
