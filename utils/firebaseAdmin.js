import 'server-only';
import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as authFor } from 'firebase-admin/auth';
import { getDatabase as databaseFor } from 'firebase-admin/database';
import { getFirestore as firestoreFor } from 'firebase-admin/firestore';
import { getStorage as storageFor } from 'firebase-admin/storage';
import { logger } from './logger';

// Firebase Admin singleton
let firebaseAdmin = null;

const initializeFirebaseAdmin = () => {
  if (firebaseAdmin) return firebaseAdmin;
  
  try {
    const existing = getApps().find(app => app.name === '[DEFAULT]');
    if (!existing) {
      let credential;
      
      if (process.env.NODE_ENV === 'production') {
        // Production deployment
        if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
          // Method 1: Full JSON (Heroku, Railway, etc.)
          const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
          credential = cert(serviceAccount);
        } else if (process.env.FIREBASE_ADMIN_PRIVATE_KEY) {
          // Method 2: Individual env vars (Vercel, Netlify)
          credential = cert({
            projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
            clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n'),
          });
        } else {
          throw new Error('Missing Firebase Admin credentials');
        }
      } else {
        // Development
        if (process.env.FIREBASE_AUTH_EMULATOR_HOST) {
          // Emulator mode
          logger.log('🔧 Using Firebase Emulator');
          credential = applicationDefault();
        } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
          // Service account file
          logger.log('🔧 Using service account file');
          credential = applicationDefault();
        } else if (process.env.FIREBASE_ADMIN_PRIVATE_KEY) {
          // Individual env vars (also support in development)
          logger.log('🔧 Using individual environment variables');
          credential = cert({
            projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
            clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n'),
          });
        } else {
          logger.warn('⚠️ No Firebase Admin credentials found');
          logger.warn('💡 For development, either:');
          logger.warn('   1. Set GOOGLE_APPLICATION_CREDENTIALS to service account file path');
          logger.warn('   2. Run Firebase emulators with FIREBASE_AUTH_EMULATOR_HOST');
          logger.warn('   3. Set FIREBASE_ADMIN_PRIVATE_KEY environment variables');
          return null;
        }
      }
      
      firebaseAdmin = initializeApp({
        credential,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || process.env.FIREBASE_DATABASE_URL,
      });
      
      logger.log('✅ Firebase Admin initialized');
    } else {
      firebaseAdmin = existing;
    }
    
    return firebaseAdmin;
    
  } catch (error) {
    logger.error('❌ Firebase Admin initialization failed:', error.message);
    
    // Provide helpful error messages
    if (error.message.includes('private_key')) {
      logger.error('💡 Make sure FIREBASE_ADMIN_PRIVATE_KEY is properly escaped');
      logger.error('   Example: "-----BEGIN PRIVATE KEY-----\\nYOUR_KEY\\n-----END PRIVATE KEY-----\\n"');
    }
    
    return null;
  }
};

// Lazy initialization
const getFirebaseAdmin = () => {
  if (!firebaseAdmin) {
    firebaseAdmin = initializeFirebaseAdmin();
  }
  return firebaseAdmin;
};

// Helper functions
export const getAuth = () => {
  const app = getFirebaseAdmin();
  return app ? authFor(app) : null;
};

export const getFirestore = () => {
  const app = getFirebaseAdmin();
  return app ? firestoreFor(app) : null;
};

/** The project's default Storage bucket, or null without Admin credentials or a bucket name. */
export const getStorageBucket = () => {
  const app = getFirebaseAdmin();
  const bucketName = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  return app && bucketName ? storageFor(app).bucket(bucketName) : null;
};

export const getDatabase = () => {
  const app = getFirebaseAdmin();
  return app ? databaseFor(app) : null;
};

export const verifyIdToken = async (idToken) => {
  const auth = getAuth();
  if (!auth) {
    throw new Error('Firebase Admin not initialized');
  }
  return await auth.verifyIdToken(idToken);
};

export const isFirebaseAdminAvailable = () => {
  return getFirebaseAdmin() !== null;
};

export default getFirebaseAdmin;
