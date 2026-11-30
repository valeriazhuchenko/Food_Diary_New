import admin from 'firebase-admin';

let db = null;
let lastError = null;

function normalizePrivateKey(raw) {
  let key = String(raw ?? '').trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }
  return key.replace(/\\n/g, '\n');
}

function hasValidFirebaseConfig() {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);

  if (!projectId || !clientEmail || !privateKey) {
    return false;
  }

  if (
    projectId.includes('your-') ||
    clientEmail.includes('your-') ||
    privateKey.includes('...')
  ) {
    return false;
  }

  if (!privateKey.includes('BEGIN PRIVATE KEY')) {
    return false;
  }

  return true;
}

export function initFirebase() {
  lastError = null;
  if (!hasValidFirebaseConfig()) {
    lastError = 'credentials_missing';
    console.warn(
      '[firebase] Credentials missing or placeholder — in-memory storage'
    );
    return null;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL.trim();
  const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);

  try {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
    }
    db = admin.firestore();
    return db;
  } catch (err) {
    lastError = err.message;
    db = null;
    console.warn('[firebase] Init failed — in-memory storage:', err.message);
    return null;
  }
}

export function getDb() {
  return db;
}

export function getFirebaseStatus() {
  return {
    credentialsConfigured: hasValidFirebaseConfig(),
    connected: Boolean(db),
    error: lastError,
  };
}

/** In-memory store when Firestore is not configured */
const memoryStore = {
  meals: new Map(),
  challenges: new Map(),
  reminders: new Map(),
  dialogs: new Map(),
};

export const memory = memoryStore;
