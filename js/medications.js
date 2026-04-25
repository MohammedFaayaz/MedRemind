// js/medications.js  –  Medication schedule helpers
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  getDocs, getDoc, query, where, serverTimestamp, onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "./firebase-config.js";

// ── Add a medication schedule ─────────────────────────────────
export async function addMedication({
  familyId, assignedTo, name, dosage,
  frequency, scheduleTimes, startDate, endDate = null, createdBy
}) {
  const ref = await addDoc(collection(db, "medications"), {
    familyId,
    assignedTo,
    name,
    dosage,
    frequency,       // "daily" | "twice_daily" | "weekly"
    scheduleTimes,   // ["08:00", "20:00"]
    startDate,
    endDate,
    isActive: true,
    createdBy,
    createdAt: serverTimestamp()
  });

  // Auto-create today's dose log entries
  await createDoseLogs(ref.id, assignedTo, familyId, scheduleTimes);
  return ref.id;
}

// ── Create dose log entries for today's schedule ─────────────
export async function createDoseLogs(medicationId, memberId, familyId, times) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const time of times) {
    const [h, m] = time.split(":").map(Number);
    const scheduledTime = new Date(today);
    scheduledTime.setHours(h, m, 0, 0);

    await addDoc(collection(db, "doseLogs"), {
      medicationId,
      memberId,
      familyId,
      scheduledTime,
      takenAt: null,
      status: "pending",  // "pending" | "taken" | "missed"
      selfieUrl: "",
      note: "",
      createdAt: serverTimestamp()
    });
  }
}

// ── Get medications for a family ─────────────────────────────
export async function getFamilyMedications(familyId) {
  const q = query(
    collection(db, "medications"),
    where("familyId", "==", familyId),
    where("isActive", "==", true)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ── Get medications assigned to a specific member ────────────
export async function getMemberMedications(memberId) {
  const q = query(
    collection(db, "medications"),
    where("assignedTo", "==", memberId),
    where("isActive", "==", true)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ── Deactivate a medication ───────────────────────────────────
export async function deactivateMedication(medicationId) {
  await updateDoc(doc(db, "medications", medicationId), { isActive: false });
}

// ── Real-time listener for medications ───────────────────────
export function listenFamilyMedications(familyId, callback) {
  const q = query(
    collection(db, "medications"),
    where("familyId", "==", familyId),
    where("isActive", "==", true)
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}
