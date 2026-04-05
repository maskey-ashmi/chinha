# Firebase Configuration Setup Guide

## ❌ Current Issue
Your Firebase credentials are not configured. The app is using placeholder values like `"YOUR_FIREBASE_API_KEY"`, causing Firebase initialization to fail.

## ✅ How to Fix

### Step 1: Get Firebase Credentials
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Go to **Project Settings** (gear icon)
4. Click **"Add App"** → Select **Web**
5. Copy the Firebase config object

Your config will look like:
```javascript
{
  apiKey: "AIzaSyD_abc123...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def456"
}
```

### Step 2: Set Environment Variables

Create a `.env` file in the root directory (copy from `.env.example`):

```bash
# .env
EXPO_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY_HERE
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abc123def456
```

### Step 3: Restart the App

After updating `.env`:
1. Stop the Expo server (Ctrl+C in terminal)
2. Clear the Expo cache: `expo start --clear`
3. Reload the app

### Step 4: Verify Firebase Initialization

Check the console logs. You should see:
```
✅ Firebase initialized successfully
```

If you still see errors, troubleshoot:

- **Missing credentials?** Check that all 6 fields are filled in `.env`
- **Wrong values?** Make sure the values from Firebase Console match exactly
- **Cache issues?** Try: `expo start --clear`

## 🔧 Firebase Setup Checklist

- [ ] Create Firebase project
- [ ] Enable Authentication (Email/Password)
- [ ] Create Firestore database
- [ ] Create collections: `staff`, `logs`
- [ ] Copy credentials to `.env`
- [ ] Restart app
- [ ] See ✅ message in console

## 📚 Firebase Collections Structure

### `staff` collection
```json
{
  "deviceId": "device-123",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "admin|staff",
  "department": "HR"
}
```

### `logs` collection
```json
{
  "staffId": "user-id",
  "deviceId": "device-123",
  "timestamp": "2024-01-15T10:30:00Z",
  "location": { "latitude": 27.7172, "longitude": 85.3240 },
  "status": "verified|failed"
}
```

## ❓ Still Having Issues?

1. **Check console output** - Look for specific error messages
2. **Verify `.env` file** - Make sure it's in the root directory
3. **Restart Expo** - Run `expo start --clear`
4. **Check Firebase credential values** - Copy/paste directly from Firebase Console
5. **Enable required services** in Firebase:
   - Authentication > Email/Password
   - Firestore Database
   - Security Rules: Allow authenticated users

---

**Note:** Never commit `.env` to git. Add it to `.gitignore`.
