// =============================================
// ONE CALL SERVICE BD — Firebase Configuration
// =============================================
// Project: onecallservice (Firebase)
// Date Saved: 2026-11-25
// 
// IMPORTANT: পরে কী করতে হবে:
// 1. Firebase Authentication চালু করা (phone/email login)
// 2. Firestore Database — বুকিং, ইউজার, সার্ভিস ডেটা সেভ করা
// 3. Firebase Storage — ছবি ও ফাইল আপলোড (প্রেসক্রিপশন, সার্ভিস ইমেজ)
// 4. Firebase Hosting — ওয়েবসাইট হোস্ট করা onecallservice.web.app
// =============================================

import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyALtR0OptTbpDwFY_kTdxdavnunc1e0gJE",
  authDomain: "onecallservice.firebaseapp.com",
  projectId: "onecallservice",
  storageBucket: "onecallservice.firebasestorage.app",
  messagingSenderId: "586613695089",
  appId: "1:586613695089:web:50d00b97a67f8fff0a31d0",
  measurementId: "G-T4EBRZ11C5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };
