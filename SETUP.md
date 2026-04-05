# 🔧 Setup Guide - Chinha-Verify

Comprehensive setup instructions for developers.

---

## Prerequisites

- Node.js 16+ and npm/yarn
- Expo CLI: `npm install -g expo-cli`
- Physical device with Expo Go app (Recommended)
- Firebase account
- Google AI account

---

## Step 1: Firebase Setup

### Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Project name: `chinha-verify`
4. Enable Google Analytics (optional)
5. Create Project

### Add Web App

1. In Project Settings > General
2. Click "Add App" > Web
3. Register app with name `ChhinaVerify`
4. Copy the config object

Example config:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyD...",
  authDomain: "chinha-verify.firebaseapp.com",
  projectId: "chinha-verify",
  storageBucket: "chinha-verify.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

### Enable Firestore

1. Go to Firestore Database
2. Click "Create Database"
3. Select "Start in test mode" (for development)
4. Choose region: `asia-southeast1` (closest to Nepal)
5. Create Database

### Create Collections

**Staff Collection** (`/staff`)
- Document ID: `staff_001`
- Add fields:
  - `name`: "Ram Bahadur" (string)
  - `role`: "Security Guard" (string)
  - `deviceId`: "device_xyz_123" (string) ← This is the lookup key
  - `assignedTask`: "Ensure all windows..." (string)
  - `email`: "ram@example.com" (string)
  - `phone`: "9841234567" (string)
  - `active`: true (boolean)

**Logs Collection** (`/logs`)
- Auto-created when staff verify
- No initial setup needed

---

## Step 2: Google Generative AI (Gemini)

### Get API Key

1. Visit [Google AI Studio](https://ai.google.dev/)
2. Click "Get API Key"
3. Create API key in Google Cloud
4. Copy the key

### Free Tier Limits

- 60 requests per minute
- Gemini 1.5 Flash model
- Perfect for this use case

---

## Step 3: Install Dependencies

```bash
cd path/to/hackathon

# Install all dependencies
npm install

# Or using yarn
yarn install

# Specific packages (if manual):
npx expo install expo-local-authentication expo-location expo-speech expo-router firebase @google/generative-ai
```

---

## Step 4: Environment Configuration

### Create .env File

```bash
cp .env.example .env
```

### Edit .env

```
# Firebase Configuration
EXPO_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY_HERE
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id

# Google Generative AI
EXPO_PUBLIC_GOOGLE_GENERATIVE_AI_KEY=YOUR_GEMINI_KEY_HERE

# App Config
EXPO_PUBLIC_APP_NAME=Chinha-Verify
EXPO_PUBLIC_APP_VERSION=1.0.0
```

---

## Step 5: Running the App

### Development Mode

```bash
npm start
```

### iOS (Simulator)

```bash
npm start
# Press 'i' or:
npm run ios
```

### Android (Emulator)

```bash
# Press 'a' or:
npm run android
```

### Web

```bash
npm run web
```

### Physical Device (Recommended)

1. Install "Expo Go" from App Store/Play Store
2. Run `npm start`
3. Scan QR code with Expo Go
4. App opens on your phone

---

## Step 6: Testing the App

### Test User Setup

Add test user to Firebase (if not already done):

```json
{
  "name": "Test User",
  "role": "Security Guard",
  "deviceId": "RN-device-id-12345",
  "assignedTask": "Complete the morning security check",
  "email": "test@example.com",
  "phone": "9801234567",
  "active": true
}
```

Get your device ID:
1. Run app on physical device
2. Check console output for device ID
3. Add to Firebase staff collection

### Test Flow

1. **Auth Screen**
   - Tap "Tap to Verify"
   - Use Fingerprint/FaceID
   - Should verify device ID

2. **Dashboard Screen**
   - Should show test user name
   - Should display assigned task
   - Should generate Nepali translation
   - Should play audio

3. **Verification**
   - Tap "Sweekar (Accept)"
   - Should get GPS location
   - Should log to Firebase
   - Should redirect to confirmation

4. **Admin Report**
   - Navigate to Reports
   - Should list verification logs
   - Should generate audit JSON

---

## Important Paths (Windows)

```
c:\TechLeadHers\lastttt\hackathon\
├── .env                              <- Your API keys go here
├── firebaseConfig.js                 <- Firebase initialization
├── App.js                            <- Main app file
├── app.json                          <- Expo config
└── README.md                         <- Full documentation
```

---

## Troubleshooting

### "Cannot find module 'expo'"
```bash
npm install
npm start
```

### "Firebase credentials invalid"
- Check `.env` file
- Verify config in Firebase Console
- Restart Expo server

### "Gemini API returns error"
- Verify API key is valid
- Check rate limits (60/min)
- Ensure internet connection

### "Biometric not working"
- Test on physical device (not emulator)
- Enable biometric in device settings
- Check `expo-local-authentication` is installed

### "Location is null"
- Grant location permission
- Ensure device has GPS
- Test on physical device
- Check battery saver is off

---

## Firebase Firestore Rules (Development)

```json
{
  "rules": {
    "staff": {
      ".read": true,
      ".write": false
    },
    "logs": {
      ".read": true,
      ".write": true
    }
  }
}
```

⚠️ **For production**, use proper authentication rules with user verification.

---

## Useful Firebase CLI Commands

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Initialize project
firebase init

# Deploy
firebase deploy

# Emulator
firebase emulators:start
```

---

## Development Tips

### Console Logging
```javascript
console.log("Debug info");      // Use in development
console.warn("Warning");        // Warnings
console.error("Error message"); // Errors
```

Check Expo console in terminal or Expo Go app

### Hot Reload
- Save file → Auto reload
- Keep Expo terminal open
- Don't close Expo Go app between changes

### Testing Different Scenarios

**No Biometric:**
- Use Android emulator (doesn't support biometric)
- Fallback will use passcode

**No GPS:**
- Test in emulator
- Will return mock location

**No Gemini:**
- If API key missing, uses fallback Nepali text
- App still works normally

---

## Production Deployment

### Build APK (Android)

```bash
eas build --platform android
```

### Build IPA (iOS)

```bash
eas build --platform ios
```

### App Store Submission

- Update app version in `app.json`
- Add screenshots & description
- Set privacy policy URL
- Ensure permissions are clear

---

## Database Backup

```bash
# Export Firestore data
firebase firestore:export ./backups

# Restore
firebase firestore:restore ./backups   
```

---

## Monitoring & Analytics

Enable Firebase Analytics:
1. Go to Firebase Console
2. Analytics section
3. Configure custom events
4. Track user engagement

---

## Support

- Expo Docs: https://docs.expo.dev/
- Firebase: https://firebase.google.com/docs
- React Native: https://reactnative.dev/
- Gemini API: https://ai.google.dev/

---

**Last Updated**: April 3, 2026
