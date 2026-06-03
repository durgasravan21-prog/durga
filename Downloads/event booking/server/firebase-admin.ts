import * as adminNamespace from 'firebase-admin';

// Fix for ESM default export behavior with firebase-admin
const admin = (adminNamespace as any).default || adminNamespace;

// Initialize firebase admin if not already initialized
if (!admin.apps.length) {
  // If the user hasn't provided a service account, we can still initialize the app 
  // with default application credentials or a dummy config to avoid crashes in test mode.
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault()
    });
  } catch (err) {
    console.warn("Firebase Admin Initialization Warning: Could not find Application Default Credentials. Using dummy config for test mode.");
    admin.initializeApp({
      projectId: "dummy-project"
    });
  }
}

export const firebaseAdmin = admin;
