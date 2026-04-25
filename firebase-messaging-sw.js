// public/firebase-messaging-sw.js
// ── This file MUST be at the ROOT of your project ──
// Firebase uses it to handle background push notifications

importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

// ⚠️ Replace with YOUR config (same as firebase-config.js)
firebase.initializeApp({
   apiKey: "AIzaSyBNaJKEy0JICpWOiF4BOjxihF1uk2-uAN8",
  authDomain: "medremind28.firebaseapp.com",
  projectId: "medremind28",
  storageBucket: "medremind28.firebasestorage.app",
  messagingSenderId: "595651440441",
  appId: "1:595651440441:web:e16ddc97340fca34ed02e8",
  measurementId: "G-97WVCNR40D"
});

const messaging = firebase.messaging();

// Handle background messages (when app is not in focus)
messaging.onBackgroundMessage(payload => {
  console.log("Background message received:", payload);
  const { title, body } = payload.notification;
  self.registration.showNotification(title, {
    body,
    icon: "/icons/pill.png",
    badge: "/icons/badge.png"
  });
});
