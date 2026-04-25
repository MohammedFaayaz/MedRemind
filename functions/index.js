// functions/index.js
// Deploy with: firebase deploy --only functions
// Required: npm install firebase-admin firebase-functions in /functions folder

const functions = require("firebase-functions");
const admin     = require("firebase-admin");
admin.initializeApp();

const db        = admin.firestore();
const messaging = admin.messaging();

// ─────────────────────────────────────────────────────────────
//  TRIGGER: When a new medication is created, schedule FCM jobs
// ─────────────────────────────────────────────────────────────
exports.onMedicationCreated = functions.firestore
  .document("medications/{medId}")
  .onCreate(async (snap, context) => {
    const med = snap.data();
    const { medId } = context.params;

    // Get the member's FCM token
    const userSnap = await db.doc(`users/${med.assignedTo}`).get();
    const fcmToken = userSnap.data()?.fcmToken;
    if (!fcmToken) {
      console.log("No FCM token for user", med.assignedTo);
      return;
    }

    // Create scheduled job documents for the next 7 days
    const batch = db.batch();
    const today = new Date();

    for (let day = 0; day < 7; day++) {
      for (const timeStr of med.scheduleTimes) {
        const [h, m] = timeStr.split(":").map(Number);
        const scheduledFor = new Date(today);
        scheduledFor.setDate(today.getDate() + day);
        scheduledFor.setHours(h, m, 0, 0);

        if (scheduledFor > new Date()) {
          const jobRef = db.collection("scheduledJobs").doc();
          batch.set(jobRef, {
            medicationId: medId,
            memberId: med.assignedTo,
            familyId: med.familyId,
            fcmToken,
            medicationName: med.name,
            dosage: med.dosage,
            scheduledFor: admin.firestore.Timestamp.fromDate(scheduledFor),
            sent: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
        }
      }
    }
    await batch.commit();
    console.log(`Scheduled FCM jobs for medication: ${med.name}`);
  });

// ─────────────────────────────────────────────────────────────
//  CRON JOB: Run every minute, send due FCM notifications
// ─────────────────────────────────────────────────────────────
exports.sendDoseReminders = functions.pubsub
  .schedule("every 1 minutes")
  .onRun(async () => {
    const now  = new Date();
    const soon = new Date(now.getTime() + 60 * 1000); // 1 min window

    const snap = await db.collection("scheduledJobs")
      .where("sent", "==", false)
      .where("scheduledFor", "<=", admin.firestore.Timestamp.fromDate(soon))
      .get();

    if (snap.empty) return;

    const batch = db.batch();
    const sends = [];

    snap.forEach(doc => {
      const job = doc.data();
      sends.push(
        messaging.send({
          token: job.fcmToken,
          notification: {
            title: "💊 Time for your medication",
            body: `${job.medicationName} — ${job.dosage}`
          },
          data: {
            medicationId: job.medicationId,
            memberId:     job.memberId,
            type:         "dose_reminder"
          },
          webpush: {
            notification: {
              icon:  "/icons/pill.png",
              badge: "/icons/badge.png",
              actions: [
                { action: "taken", title: "✅ Taken" },
                { action: "snooze", title: "⏰ Snooze 15m" }
              ]
            }
          }
        }).catch(err => console.error("FCM send error:", err))
      );
      batch.update(doc.ref, { sent: true });
    });

    await Promise.all(sends);
    await batch.commit();
    console.log(`Sent ${sends.length} dose reminders.`);
  });

// ─────────────────────────────────────────────────────────────
//  TRIGGER: Auto mark doses as missed if not taken within 1hr
// ─────────────────────────────────────────────────────────────
exports.autoMarkMissed = functions.pubsub
  .schedule("every 30 minutes")
  .onRun(async () => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const snap = await db.collection("doseLogs")
      .where("status", "==", "pending")
      .where("scheduledTime", "<=", admin.firestore.Timestamp.fromDate(oneHourAgo))
      .get();

    if (snap.empty) return;

    const batch = db.batch();
    snap.forEach(doc => {
      batch.update(doc.ref, { status: "missed" });
    });
    await batch.commit();
    console.log(`Auto-marked ${snap.size} doses as missed.`);
  });
