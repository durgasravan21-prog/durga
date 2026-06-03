import { initializeApp, cert, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import serviceAccount from './firebase-service-account.json';

let app;

try {
  if (getApps().length === 0) {
    app = initializeApp({
      credential: cert(serviceAccount as any),
    });
    console.log("[Firebase Admin] Initialized successfully via bundled JSON");
  } else {
    app = getApp();
  }
} catch (error: any) {
  if (!error.message?.includes("already exists")) {
    console.error("[Firebase Admin] Failed to initialize", error);
  }
}

export const auth = getAuth(app);
