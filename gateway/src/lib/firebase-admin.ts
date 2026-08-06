import admin from 'firebase-admin';

// Initialise once — service account JSON is injected via env var
if (!admin.apps.length) {
  const serviceAccount = JSON.parse(
    Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 ?? '', 'base64').toString('utf8')
  );
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}

export const firebaseAdmin = admin;
