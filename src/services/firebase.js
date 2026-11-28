// ===============================================================
// ONE CALL SERVICE BANGLADESH — FIREBASE REAL-TIME ENGINE
// ===============================================================
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: "AIzaSyALtR0OptTbpDwFY_kTdxdavnunc1e0gJE",
  authDomain: "onecallservice.firebaseapp.com",
  projectId: "onecallservice",
  storageBucket: "onecallservice.firebasestorage.app",
  messagingSenderId: "586613695089",
  appId: "1:586613695089:web:50d00b97a67f8fff0a31d0",
  measurementId: "G-T4EBRZ11C5"
};

// Graceful initialization
let app = null;
let db = null;
let auth = null;
let storage = null;
let isInitialized = false;

try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  storage = getStorage(app);
  isInitialized = true;
  console.log('[Firebase] Successfully initialized One Call Service Cloud Database');
} catch (error) {
  console.warn('[Firebase] Initialization error, falling back to local real-time mode:', error);
}

export { app, db, auth, storage, isInitialized };

// Real-time listener generator for any collection
export function subscribeToCollection(collectionName, onData, onError) {
  if (!db) {
    if (onError) onError(new Error('Firebase DB not initialized'));
    return () => {};
  }

  try {
    const colRef = collection(db, collectionName);
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const items = [];
        snapshot.forEach((docSnapshot) => {
          items.push({ id: docSnapshot.id, ...docSnapshot.data() });
        });
        onData(items);
      },
      (error) => {
        console.warn(`[Firebase] Listener error on collection '${collectionName}':`, error);
        if (onError) onError(error);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn(`[Firebase] Failed to attach listener to '${collectionName}':`, err);
    if (onError) onError(err);
    return () => {};
  }
}

// Write document to Firestore (upsert)
export async function syncDocument(collectionName, docId, data) {
  if (!db) return false;
  try {
    const docRef = doc(db, collectionName, String(docId));
    await setDoc(docRef, { ...data, updatedAt: new Date().toISOString() }, { merge: true });
    return true;
  } catch (error) {
    console.warn(`[Firebase] Error saving to ${collectionName}/${docId}:`, error);
    return false;
  }
}

// Delete document from Firestore
export async function removeDocument(collectionName, docId) {
  if (!db) return false;
  try {
    const docRef = doc(db, collectionName, String(docId));
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.warn(`[Firebase] Error deleting from ${collectionName}/${docId}:`, error);
    return false;
  }
}

// Seed initial data to Firestore if collection is empty
export async function seedCollectionIfEmpty(collectionName, initialData) {
  if (!db) return;
  try {
    const colRef = collection(db, collectionName);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty && Array.isArray(initialData)) {
      console.log(`[Firebase] Seeding ${initialData.length} records into '${collectionName}'...`);
      for (const item of initialData) {
        if (item.id) {
          await setDoc(doc(db, collectionName, String(item.id)), item);
        } else {
          await addDoc(colRef, item);
        }
      }
      console.log(`[Firebase] Seeding '${collectionName}' completed!`);
    }
  } catch (error) {
    console.warn(`[Firebase] Seeding notice for '${collectionName}':`, error.message);
  }
}
