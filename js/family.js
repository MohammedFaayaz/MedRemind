// js/family.js  –  Family management helpers
import {
  collection, doc, addDoc, setDoc, getDoc,
  getDocs, updateDoc, serverTimestamp, query, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "./firebase-config.js";

// ── Create a new family (called right after caregiver registers) ──
export async function createFamily(caregiverId, familyName) {
  const ref = await addDoc(collection(db, "families"), {
    familyName,
    caregiverId,
    memberIds: [caregiverId],
    createdAt: serverTimestamp()
  });

  // Link family back to the caregiver's user doc
  await updateDoc(doc(db, "users", caregiverId), { familyId: ref.id });

  // Add caregiver as first member in subcollection
  await setDoc(doc(db, "families", ref.id, "members", caregiverId), {
    userId: caregiverId,
    nickname: "Me (Caregiver)",
    avatarUrl: "",
    joinedAt: serverTimestamp()
  });

  return ref.id;
}

// ── Add a member to an existing family ───────────────────────
export async function addFamilyMember(familyId, memberId, nickname) {
  // Add to subcollection
  await setDoc(doc(db, "families", familyId, "members", memberId), {
    userId: memberId,
    nickname,
    avatarUrl: "",
    joinedAt: serverTimestamp()
  });

  // Push memberId into memberIds array
  const familyRef = doc(db, "families", familyId);
  const snap = await getDoc(familyRef);
  const current = snap.data().memberIds || [];
  await updateDoc(familyRef, { memberIds: [...current, memberId] });

  // Update member's user doc
  await updateDoc(doc(db, "users", memberId), { familyId });
}

// ── Get all members of a family ───────────────────────────────
export async function getFamilyMembers(familyId) {
  const snap = await getDocs(collection(db, "families", familyId, "members"));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ── Get family data ───────────────────────────────────────────
export async function getFamily(familyId) {
  const snap = await getDoc(doc(db, "families", familyId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}
