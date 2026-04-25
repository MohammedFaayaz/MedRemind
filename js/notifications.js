// js/notifications.js  –  FCM push notifications
import {
  getToken, onMessage
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging.js";
import {
  doc, updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { messaging, db } from "./firebase-config.js";
import { auth } from "./firebase-config.js";

// ── STEP: replace with your VAPID key from Firebase Console ──
// Firebase Console → Project Settings → Cloud Messaging → Web Push certificates
const VAPID_KEY = "BAtbb06aj5adNVB4LmD9WpJuTBHCbycKSrKfUArGwfBffaRV77mMiUyYbegMweKdXLdf9sXtlG6zFoWvBVa7D-w";

// ── Request notification permission + get token ──────────────
export async function requestNotificationPermission() {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      console.warn("Notification permission denied.");
      return null;
    }

    const token = await getToken(messaging, { vapidKey: VAPID_KEY });
    if (token && auth.currentUser) {
      // Save FCM token to Firestore user doc
      await updateDoc(doc(db, "users", auth.currentUser.uid), { fcmToken: token });
      console.log("FCM Token saved:", token);
    }
    return token;
  } catch (err) {
    console.error("FCM token error:", err);
    return null;
  }
}

// ── Listen for foreground messages ───────────────────────────
export function onForegroundMessage(callback) {
  return onMessage(messaging, payload => {
    console.log("Foreground message received:", payload);
    callback(payload);
  });
}

// ── Show a browser notification manually ─────────────────────
export function showLocalNotification(title, body) {
  if (Notification.permission === "granted") {
    new Notification(title, {
      body,
      icon: "/icons/pill.png"
    });
  }
}
