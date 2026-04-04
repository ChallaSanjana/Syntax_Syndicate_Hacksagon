import admin from "firebase-admin";
import dotenv from "dotenv";

dotenv.config();

let serviceAccount = null;
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  } catch (error) {
    console.warn("FIREBASE_SERVICE_ACCOUNT is not valid JSON.");
  }
}

if (serviceAccount && admin.apps.length === 0) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
} else if (!serviceAccount) {
  console.warn(
    "Firebase service account not configured. Push notifications are disabled."
  );
}

export const firebaseAdmin = admin;
export const bucket = admin.apps.length ? admin.storage().bucket() : null;
