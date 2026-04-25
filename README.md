# 💊 MedRemind — Setup Guide

A family medication tracking web app built with **HTML, CSS, vanilla JS** and **Firebase**.

---

## 📁 Project Structure

```
medremind/
├── index.html                  ← Login page
├── register.html               ← Registration page
├── firebase-messaging-sw.js    ← FCM service worker (MUST be at root)
├── firestore.rules             ← Firestore security rules
├── css/
│   └── style.css               ← Full design system
├── js/
│   ├── firebase-config.js      ← 🔑 Your Firebase config goes here
│   ├── auth.js                 ← Auth helpers (login, register, logout)
│   ├── family.js               ← Family management
│   ├── medications.js          ← Medication CRUD + dose log creation
│   ├── doseLogs.js             ← Mark taken/missed, selfie upload
│   └── notifications.js        ← FCM push notification helpers
├── pages/
│   ├── dashboard.html          ← Caregiver dashboard (real-time)
│   ├── medications.html        ← Add/manage medications
│   ├── members.html            ← Add family members
│   ├── member.html             ← Member's personal dose view
│   └── profile.html            ← Member profile (shows UID)
└── functions/
    └── index.js                ← Cloud Functions (FCM scheduler)
```

---

## 🚀 Step-by-Step Setup

### Step 1 — Create Firebase Project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → name it `medremind`
3. Disable Google Analytics (optional) → Click **Create project**

---

### Step 2 — Enable Firebase Services

In the Firebase console, enable these one by one:

#### 2a. Firebase Authentication
- Left menu → **Authentication** → Get Started
- Enable **Email/Password** provider

#### 2b. Firestore Database
- Left menu → **Firestore Database** → Create database
- Choose **Start in test mode** (we'll add rules later)
- Pick your region (e.g. `asia-south1` for India)

#### 2c. Cloud Storage
- Left menu → **Storage** → Get Started
- Start in test mode → Choose same region as Firestore

#### 2d. Cloud Messaging (FCM)
- Left menu → **Project Settings** → **Cloud Messaging** tab
- Generate a **Web Push certificate** → copy the **VAPID key**

---

### Step 3 — Get Your Firebase Config

1. Firebase Console → **Project Settings** (gear icon) → **Your apps**
2. Click **Add app** → Web (`</>`) → register app name `medremind`
3. Copy the `firebaseConfig` object

---

### Step 4 — Paste Config Into Code

Open `js/firebase-config.js` and replace the placeholder values:

```js
const firebaseConfig = {
  apiKey:            "AIzaSy...",
  authDomain:        "medremind-xxxx.firebaseapp.com",
  projectId:         "medremind-xxxx",
  storageBucket:     "medremind-xxxx.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abc123"
};
```

Also paste the same config in `firebase-messaging-sw.js`.

Then in `js/notifications.js`, paste your **VAPID key**:
```js
const VAPID_KEY = "BNLtK...your_vapid_key...";
```

---

### Step 5 — Deploy Firestore Security Rules

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```
2. Login:
   ```bash
   firebase login
   ```
3. Init project in your medremind folder:
   ```bash
   firebase init
   ```
   - Select: Firestore, Functions, Storage, Hosting
   - Use existing project: `medremind-xxxx`
4. Deploy rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

---

### Step 6 — Set Up Cloud Functions

```bash
cd functions
npm install firebase-admin firebase-functions
cd ..
firebase deploy --only functions
```

---

### Step 7 — Run Locally

Since we use ES module `type="module"` scripts, you **must** serve via HTTP (not file://). Use:

```bash
# Option A: Firebase local server
firebase serve

# Option B: VS Code Live Server extension
# Right-click index.html → Open with Live Server

# Option C: Python
python3 -m http.server 8080
```

Open: [http://localhost:5000](http://localhost:5000)

---

### Step 8 — Deploy to Firebase Hosting

```bash
firebase deploy --only hosting
```

Your app goes live at: `https://medremind-xxxx.web.app`

---

## 🔥 Firebase Features Used

| Feature | Where Used |
|---|---|
| **Firebase Auth** | Login, register, session management |
| **Firestore** | Users, families, medications, dose logs — real-time listeners |
| **Cloud Storage** | Selfie photo uploads for dose proof |
| **FCM** | Push notifications for dose reminders |
| **Cloud Functions** | Auto-schedule FCM jobs, auto-mark missed doses |
| **Security Rules** | Role-based read/write protection |

---

## 👥 User Flow

### Caregiver:
1. Register → Family is auto-created
2. Add medications → Dose logs auto-generated daily
3. Add members by their UID
4. Dashboard shows real-time dose status for all members

### Member:
1. Register (as member role)
2. Share UID from profile page with caregiver
3. Caregiver adds them to family
4. Member sees their daily medications → marks taken with optional selfie

---

## 📌 Firestore Indexes Needed

Run these queries or Firebase will auto-prompt you to create indexes:

- `doseLogs` → `familyId` ASC + `scheduledTime` ASC
- `doseLogs` → `memberId` ASC + `scheduledTime` ASC
- `medications` → `familyId` ASC + `isActive` ASC

Firebase will show index-creation links in the browser console when you first run queries.

---

## 🛠 Common Issues

| Problem | Fix |
|---|---|
| Blank page on `file://` | Serve via localhost (Step 7) |
| FCM not working | Check VAPID key + service worker at root |
| Firestore permission denied | Check security rules + user role in Firestore |
| Functions not deploying | Run `npm install` inside `/functions` first |
