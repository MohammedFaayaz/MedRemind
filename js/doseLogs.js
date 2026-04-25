// js/doseLogs.js  –  Dose logging: mark taken, upload selfie
import {
  collection, doc, updateDoc, getDocs, query,
  where, orderBy, onSnapshot, serverTimestamp, Timestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  ref as storageRef, uploadBytes, getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";
import { db, storage } from "./firebase-config.js";

// ── Upload selfie photo to Cloud Storage ─────────────────────
export async function uploadSelfie(file, logId) {
  const path = `selfies/${logId}_${Date.now()}.jpg`;
  const fileRef = storageRef(storage, path);
  await uploadBytes(fileRef, file);
  const url = await getDownloadURL(fileRef);
  return url;
}

// ── Mark a dose as taken (with optional selfie) ──────────────
export async function markDoseTaken(logId, selfieFile = null, note = "") {
  let selfieUrl = "";
  if (selfieFile) {
    selfieUrl = await uploadSelfie(selfieFile, logId);
  }
  await updateDoc(doc(db, "doseLogs", logId), {
    status: "taken",
    takenAt: serverTimestamp(),
    selfieUrl,
    note
  });
}

// ── Mark a dose as missed ─────────────────────────────────────
export async function markDoseMissed(logId) {
  await updateDoc(doc(db, "doseLogs", logId), {
    status: "missed",
    takenAt: null
  });
}

// ── Get today's dose logs for a member ───────────────────────
export async function getTodayLogs(memberId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const q = query(
    collection(db, "doseLogs"),
    where("memberId", "==", memberId),
    where("scheduledTime", ">=", Timestamp.fromDate(today)),
    where("scheduledTime", "<", Timestamp.fromDate(tomorrow)),
    orderBy("scheduledTime", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ── Get all logs for a family (caregiver dashboard) ───────────
export async function getFamilyLogs(familyId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const q = query(
    collection(db, "doseLogs"),
    where("familyId", "==", familyId),
    where("scheduledTime", ">=", Timestamp.fromDate(today)),
    where("scheduledTime", "<", Timestamp.fromDate(tomorrow)),
    orderBy("scheduledTime", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ── Real-time listener for today's family logs ────────────────
export function listenFamilyLogs(familyId, callback) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const q = query(
    collection(db, "doseLogs"),
    where("familyId", "==", familyId),
    where("scheduledTime", ">=", Timestamp.fromDate(today)),
    where("scheduledTime", "<", Timestamp.fromDate(tomorrow)),
    orderBy("scheduledTime", "asc")
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

// ── Real-time listener for a single member's today logs ───────
export function listenMemberTodayLogs(memberId, callback) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const q = query(
    collection(db, "doseLogs"),
    where("memberId", "==", memberId),
    where("scheduledTime", ">=", Timestamp.fromDate(today)),
    where("scheduledTime", "<", Timestamp.fromDate(tomorrow)),
    orderBy("scheduledTime", "asc")
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}
