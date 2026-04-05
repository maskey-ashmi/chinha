import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { 
  getAuth, 
  initializeAuth, 
  getReactNativePersistence 
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";


// Get Firebase config from environment variables (from .env file)

const firebaseConfig = {

  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,

  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,

  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,

  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,

  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,

  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,

};



// Validate Firebase config

const requiredFields = [

  "apiKey",

  "authDomain",

  "projectId",

  "storageBucket",

  "messagingSenderId",

  "appId",

];

const missingFields = requiredFields.filter(

  (field) => !firebaseConfig[field]

);



if (missingFields.length > 0) {

  console.error(

    "❌ FIREBASE CONFIGURATION ERROR - Missing credentials:",

    missingFields

  );

  console.error(

    "📋 Please set up your .env file with Firebase credentials"

  );

  console.error("📖 Follow FIREBASE_SETUP.md for instructions");

} else {

  console.log("✅ Firebase credentials loaded from environment");

}

// Initialize Firebase
let app, db, auth;

try {
  // Initialize App - check if already exists
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
    console.log("✅ Firebase App initialized");
  } else {
    app = getApp();
    console.log("✅ Firebase App instance retrieved");
  }

  // Initialize Firestore
  db = getFirestore(app);
  console.log("✅ Firestore initialized");

  // Initialize Auth with Persistence Singleton Check
  try {
    // Initialize auth with persistence (will return existing instance if already initialized)
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
    console.log("✅ Firebase Auth initialized with persistence");
  } catch (authError) {
    // If auth is already initialized, get the existing instance
    try {
      auth = getAuth(app);
      console.log("✅ Firebase Auth (existing instance retrieved)");
    } catch (getAuthError) {
      console.error("Auth initialization error:", getAuthError.message);
      throw getAuthError;
    }
  }

  console.log("✅ Firebase Services Synchronized Successfully");
} catch (error) {
  console.error("❌ Firebase Initialization Error:", error.message);
}

export { app, db, auth };
export default { app, db, auth };