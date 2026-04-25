// ============================================================
//  STEP 1: Replace this with YOUR Firebase project config
//  Go to: Firebase Console → Project Settings → Your Apps → SDK setup
// ============================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";
import { getMessaging } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging.js";

const firebaseConfig = {
  apiKey: "AIzaSyBNaJKEy0JICpWOiF4BOjxihF1uk2-uAN8",
  authDomain: "medremind28.firebaseapp.com",
  projectId: "medremind28",
  storageBucket: "medremind28.firebasestorage.app",
  messagingSenderId: "595651440441",
  appId: "1:595651440441:web:e16ddc97340fca34ed02e8",
  measurementId: "G-97WVCNR40D"
};
const app = initializeApp(firebaseConfig);

export const auth     = getAuth(app);
export const db       = getFirestore(app);
export const storage  = getStorage(app);
export const messaging = getMessaging(app);
export default app;
