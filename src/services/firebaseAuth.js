// ===============================================================
// ONE CALL SERVICE BANGLADESH — FIREBASE AUTHENTICATION ENGINE
// ===============================================================
import {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  onAuthStateChanged,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Friendly error message translator (Bengali & English)
 */
export function getAuthErrorMessage(errorCode, lang = 'bn') {
  const isBn = lang === 'bn';
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return isBn
        ? 'এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট রয়েছে। দয়া করে লগইন করুন।'
        : 'An account already exists with this email. Please log in.';
    case 'auth/invalid-email':
      return isBn
        ? 'দয়া করে একটি সঠিক ও কার্যকর ইমেইল অ্যাড্রেস লিখুন।'
        : 'Please enter a valid email address.';
    case 'auth/weak-password':
      return isBn
        ? 'পাসওয়ার্ড অত্যন্ত দুর্বল। অন্তত ৬টি অক্ষর বা সংখ্যা দিন।'
        : 'Password is too weak. Please use at least 6 characters.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return isBn
        ? 'ভুল ইমেইল বা পাসওয়ার্ড দেওয়া হয়েছে। পুনরায় চেষ্টা করুন।'
        : 'Invalid email or password. Please try again.';
    case 'auth/user-not-found':
      return isBn
        ? 'এই ইমেইল দিয়ে কোনো অ্যাকাউন্ট পাওয়া যায়নি।'
        : 'No account found with this email.';
    case 'auth/popup-closed-by-user':
      return isBn
        ? 'গুগল সাইন-ইন উইন্ডো বন্ধ করা হয়েছে।'
        : 'Google sign-in popup was closed before completion.';
    case 'auth/popup-blocked':
      return isBn
        ? 'ব্রাউজারে পপ-আপ ব্লক করা আছে। দয়া করে পপ-আপ অ্যালাউ করুন।'
        : 'Pop-up blocked by browser. Please allow popups and try again.';
    case 'auth/network-request-failed':
      return isBn
        ? 'ইন্টারনেট সংযোগে সমস্যা দেখা দিয়েছে। সংযোগ চেক করুন।'
        : 'Network connection issue. Please check your internet connection.';
    case 'auth/unauthorized-domain':
      return isBn
        ? 'এই ডোমেনটি ফায়ারবেস অথেন্টিকেশনে অনুমোদিত নয়। দয়া করে Firebase Console -> Authentication -> Settings -> Authorized domains-এ "one-call-service.vercel.app" ডোমেনটি অ্যাড করুন।'
        : 'This domain is not authorized for Google Sign-In. Please add "one-call-service.vercel.app" to Firebase Console -> Authentication -> Settings -> Authorized domains.';
    case 'auth/too-many-requests':
      return isBn
        ? 'অতিরিক্ত বার ভুল চেষ্টার কারণে সাময়িকভাবে বন্ধ। কিছুক্ষণ পর চেষ্টা করুন।'
        : 'Access temporarily blocked due to many attempts. Try again later.';
    default:
      return isBn
        ? 'লগইন বা সাইন-আপ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
        : 'Authentication failed. Please try again.';
  }
}

/**
 * 1-Click Google Sign-In
 */
export async function loginWithGoogle() {
  if (!auth) throw new Error('Firebase Auth is not initialized');
  
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;

  // Retrieve or create user profile in Firestore
  let profile = {
    uid: user.uid,
    name: user.displayName || 'সম্মানিত গ্রাহক',
    email: user.email || '',
    phone: user.phoneNumber || '',
    photoURL: user.photoURL || '',
    role: 'customer',
    area: 'kolatoli', // Default to Cox's Bazar prime zone
    address: '',
    updatedAt: new Date().toISOString(),
  };

  if (db) {
    try {
      const userRef = doc(db, 'users', user.uid);
      const snapshot = await getDoc(userRef);
      if (snapshot.exists()) {
        profile = { ...profile, ...snapshot.data() };
      } else {
        await setDoc(userRef, {
          ...profile,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.warn('[FirebaseAuth] Firestore sync warning:', err.message);
    }
  }

  return { user, profile };
}

/**
 * Direct Email & Password Sign Up
 */
export async function registerWithEmail({
  email,
  password,
  fullName,
  phone,
  area = 'kolatoli',
  address = '',
  promoCode = '',
}) {
  if (!auth) throw new Error('Firebase Auth is not initialized');

  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const user = result.user;

  // Update Auth Profile Display Name
  if (fullName.trim()) {
    try {
      await updateProfile(user, { displayName: fullName.trim() });
    } catch (e) {
      console.warn('Could not update displayName:', e);
    }
  }

  const profile = {
    uid: user.uid,
    name: fullName.trim() || 'সম্মানিত গ্রাহক',
    email: email.trim(),
    phone: phone.trim(),
    area: area || 'kolatoli',
    address: address.trim(),
    promoCode: promoCode.trim().toUpperCase(),
    role: 'customer',
    photoURL: user.photoURL || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Cache locally immediately so profile is never lost
  try {
    localStorage.setItem('ocs_v2_profile_' + user.uid, JSON.stringify(profile));
    localStorage.setItem('ocs_v2_profile_' + email.trim().toLowerCase(), JSON.stringify(profile));
    localStorage.setItem('ocs_v2_customer_user', JSON.stringify(profile));
  } catch (e) {}

  // Sync to Firestore 'users' collection
  if (db) {
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        ...profile,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('[FirebaseAuth] Firestore write error:', err.message);
    }
  }

  return { user, profile };
}

/**
 * Direct Email & Password Sign In
 */
export async function loginWithEmail(email, password) {
  if (!auth) throw new Error('Firebase Auth is not initialized');

  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  const user = result.user;

  // Check local profile cache
  let localProfile = null;
  try {
    const savedById = localStorage.getItem('ocs_v2_profile_' + user.uid);
    const savedByEmail = localStorage.getItem('ocs_v2_profile_' + email.trim().toLowerCase());
    localProfile = savedById ? JSON.parse(savedById) : (savedByEmail ? JSON.parse(savedByEmail) : null);
  } catch (e) {}

  let profile = {
    uid: user.uid,
    name: user.displayName || localProfile?.name || 'সম্মানিত গ্রাহক',
    email: user.email || localProfile?.email || email.trim(),
    phone: user.phoneNumber || localProfile?.phone || '',
    photoURL: user.photoURL || localProfile?.photoURL || '',
    role: localProfile?.role || 'customer',
    area: localProfile?.area || 'kolatoli',
    address: localProfile?.address || '',
    updatedAt: new Date().toISOString(),
    ...(localProfile || {}),
  };

  if (db) {
    try {
      const userRef = doc(db, 'users', user.uid);
      const snapshot = await getDoc(userRef);
      if (snapshot.exists()) {
        profile = { ...profile, ...snapshot.data() };
      }
    } catch (err) {
      console.warn('[FirebaseAuth] Firestore read error:', err.message);
    }
  }

  try {
    localStorage.setItem('ocs_v2_profile_' + user.uid, JSON.stringify(profile));
    localStorage.setItem('ocs_v2_customer_user', JSON.stringify(profile));
  } catch (e) {}

  return { user, profile };
}

/**
 * Logout
 */
export async function logoutUser() {
  if (auth) {
    await signOut(auth);
  }
}

/**
 * Password Reset
 */
export async function sendResetPassword(email) {
  if (!auth) throw new Error('Firebase Auth is not initialized');
  await sendPasswordResetEmail(auth, email.trim());
}

/**
 * Update Firebase Auth display name / HTTPS photo URL safely (never pushes long base64 strings to Auth)
 */
export async function updateAuthUserDisplay({ displayName, photoURL }) {
  if (!auth?.currentUser) return false;
  try {
    const patch = {};
    if (displayName && displayName.trim()) {
      patch.displayName = displayName.trim();
    }
    if (photoURL && typeof photoURL === 'string' && !photoURL.startsWith('data:')) {
      patch.photoURL = photoURL;
    }
    if (Object.keys(patch).length > 0) {
      await updateProfile(auth.currentUser, patch);
    }
    return true;
  } catch (err) {
    console.warn('[FirebaseAuth] updateProfile warning:', err?.message);
    return false;
  }
}

/**
 * Change logged-in email/password user's password cleanly (re-authenticating if needed)
 */
export async function changeAuthPassword({ currentPassword = '', newPassword = '' }) {
  if (!auth?.currentUser) {
    return { ok: true, localOnly: true };
  }
  const user = auth.currentUser;
  const hasPasswordProvider = user.providerData?.some((p) => p.providerId === 'password');
  if (!hasPasswordProvider) {
    return {
      ok: false,
      errorBn: 'আপনি গুগল (Google) দিয়ে লগইন করেছেন; গুগল অ্যাকাউন্টের পাসওয়ার্ড এখান থেকে পরিবর্তন করা যায় না।',
      errorEn: 'You signed in with Google. Password is managed by your Google Account.',
    };
  }
  try {
    if (currentPassword && user.email) {
      const cred = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, cred);
    }
    await updatePassword(user, newPassword);
    return { ok: true };
  } catch (err) {
    if (err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
      return {
        ok: false,
        errorBn: 'বর্তমান পাসওয়ার্ডটি সঠিক নয়।',
        errorEn: 'Current password is incorrect.',
      };
    }
    if (err?.code === 'auth/requires-recent-login') {
      return {
        ok: false,
        errorBn: 'পাসওয়ার্ড পরিবর্তনের জন্য অনুগ্রহ করে বর্তমান পাসওয়ার্ডটি লিখুন।',
        errorEn: 'Please enter your current password to verify your identity.',
      };
    }
    return {
      ok: false,
      errorBn: 'পাসওয়ার্ড আপডেট করা যায়নি। কমপক্ষে ৬ অক্ষর দিয়ে আবার চেষ্টা করুন।',
      errorEn: err?.message || 'Failed to update password.',
    };
  }
}

export function maskEmailAddress(email = '') {
  const clean = String(email || '').trim();
  const [local, domain] = clean.split('@');
  if (!local || !domain) return clean;
  if (local.length <= 2) return `${local[0] || '*'}***@${domain}`;
  return `${local.slice(0, 2)}${'*'.repeat(Math.min(5, local.length - 2))}@${domain}`;
}

/**
 * Look up a customer's registered login email via their 11-digit BD mobile number
 * when they forgot their email ID / password.
 */
export async function findCustomerEmailByPhone(phoneInput = '') {
  const digits = String(phoneInput || '').replace(/\D/g, '');
  const cleanPhone = digits.length > 11 && digits.startsWith('88') ? digits.slice(2) : digits;
  if (!cleanPhone || cleanPhone.length < 10) {
    return { ok: false, errorCode: 'invalid_phone' };
  }
  const suffix10 = cleanPhone.slice(-10);

  if (db) {
    try {
      const snap = await getDocs(collection(db, 'users'));
      let matched = null;
      snap.forEach((d) => {
        if (matched) return;
        const data = d.data() || {};
        const pDigits = String(data.phone || '').replace(/\D/g, '');
        const pNorm = pDigits.length > 11 && pDigits.startsWith('88') ? pDigits.slice(2) : pDigits;
        if (pNorm && (pNorm === cleanPhone || pNorm.slice(-10) === suffix10) && data.email) {
          matched = {
            email: String(data.email).trim(),
            maskedEmail: maskEmailAddress(data.email),
            name: data.name || '',
          };
        }
      });
      if (matched) {
        return { ok: true, ...matched };
      }
    } catch (err) {
      console.warn('[FirebaseAuth] Phone lookup error:', err?.message);
    }
  }

  return { ok: false, errorCode: 'not_found' };
}

/**
 * Realtime Auth State Listener
 */
export function subscribeToAuth(callback) {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback(null);
      return;
    }

    // Check local profile cache
    let localProfile = null;
    try {
      const savedById = localStorage.getItem('ocs_v2_profile_' + user.uid);
      const savedByEmail = user.email ? localStorage.getItem('ocs_v2_profile_' + user.email.toLowerCase()) : null;
      localProfile = savedById ? JSON.parse(savedById) : (savedByEmail ? JSON.parse(savedByEmail) : null);
    } catch (e) {}

    let profile = {
      uid: user.uid,
      name: user.displayName || localProfile?.name || 'সম্মানিত গ্রাহক',
      email: user.email || localProfile?.email || '',
      phone: user.phoneNumber || localProfile?.phone || '',
      photoURL: user.photoURL || localProfile?.photoURL || '',
      role: localProfile?.role || 'customer',
      area: localProfile?.area || 'kolatoli',
      address: localProfile?.address || '',
      ...(localProfile || {}),
    };

    if (db) {
      try {
        const userRef = doc(db, 'users', user.uid);
        const snapshot = await getDoc(userRef);
        if (snapshot.exists()) {
          profile = { ...profile, ...snapshot.data() };
        }
      } catch (e) {
        console.warn('[FirebaseAuth] Could not load profile from Firestore:', e);
      }
    }

    callback({ user, profile });
  });
}
