# 🔐 Chinha-Verify

**BIM Tool for Institutional Staff Management**  
A React Native mobile app using Expo SDK 50+ for biometric-authenticated staff verification with AI-powered task translation to Nepali.

---

## 📋 Project Overview

**Chinha-Verify** is a vertical integrated system designed for institutional staff accountability:

- **Hardware Layer**: Biometric authentication (Fingerprint/Face ID) + GPS location
- **Network Layer**: Firebase real-time sync & Firestore database
- **Intelligence Layer**: Google Generative AI (Gemini) for Nepali NLP translation
- **Business Layer**: Audit logs for HR compliance & informed consent

### Key Features

✅ Biometric Authentication (expo-local-authentication)  
✅ GPS Location Tracking (expo-location)  
✅ Nepali Text-to-Speech (expo-speech)  
✅ Google Gemini AI Integration (Task Translation)  
✅ Firebase Firestore Backend  
✅ Admin Report Generation  
✅ Low-Literacy Friendly UI (Large icons, minimal text)  
✅ Enterprise Blue/White Theme  

---

## 🚀 Quick Start

### **Hour 1-2: Environment Setup**

#### Step 1: Install Expo CLI

```bash
npm install -g eas-cli expo-cli
```

#### Step 2: Clone/Setup Project

```bash
cd c:\TechLeadHers\lastttt\hackathon
npm install
```

#### Step 3: Get API Keys

**Firebase Setup:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Add a Web app to your project
4. Copy your config object

**Gemini API Setup:**
1. Visit [Google AI Studio](https://ai.google.dev/)
2. Click "Get API Key"
3. Copy your free API key

#### Step 4: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-messaging-id
EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id
EXPO_PUBLIC_GOOGLE_GENERATIVE_AI_KEY=your_gemini_api_key
```

---

### **Hour 3-6: Firebase Database Prep**

#### Create Firestore Collections

**1. Staff Collection**
- Path: `/staff/`
- Add Document with ID: `staff_001`

```json
{
  "name": "Ram Bahadur",
  "role": "Security Guard",
  "deviceId": "device_xyz_123",
  "assignedTask": "Ensure all windows in Block A are locked before 6 PM.",
  "email": "ram@example.com",
  "phone": "9841234567",
  "active": true,
  "createdAt": "2026-01-15"
}
```

**2. Logs Collection**
- Path: `/logs/`
- (Auto-populated when staff verify)

Schema:
```json
{
  "staffId": "staff_001",
  "name": "Ram Bahadur",
  "role": "Security Guard",
  "status": "Verified_Consent",
  "timestamp": "2026-04-03T10:30:00Z",
  "coords": {
    "latitude": 27.7173,
    "longitude": 85.3240,
    "accuracy": 5.5
  },
  "taskId": null,
  "deviceInfo": {
    "deviceName": "Pixel 6",
    "modelName": "Pixel 6",
    "osVersion": "13"
  }
}
```

---

### **Hour 7-12: Run & Test**

#### Starting the App

```bash
npm start
```

**Options:**
- Press `i` for iOS (Simulator)
- Press `a` for Android (Emulator)
- Press `w` for Web
- Scan QR code with **Expo Go** app (Physical Device - Recommended!)

⚠️ **IMPORTANT**: Test on physical device for accurate biometric & GPS

#### Testing Flow

1. **Auth Screen**
   - Tap "Tap to Verify" button
   - Use device biometric (Fingerprint/FaceID)
   - System will look up `deviceId` in Firebase

2. **Dashboard Screen**
   - Displays staff name & role
   - Shows English task
   - AI generates Nepali translation (via Gemini)
   - Tap "🔊 Play Audio" to hear Nepali Task
   - Tap "Sweekar (Accept)" button

3. **Verification**
   - Gets GPS location
   - Logs to Firebase `/logs` collection
   - Shows confirmation with coordinates

4. **Admin Reports**
   - Access via navigation
   - View all logs
   - Generate monthly audit (JSON to console)

---

## 📁 Project Structure

```
hackathon/
├── App.js                          # Main app with navigation
├── app.json                        # Expo configuration
├── package.json                    # Dependencies
├── firebaseConfig.js               # Firebase initialization
├── .env                            # Environment variables
├── babel.config.js                 # Babel config
│
├── screens/
│   ├── AuthScreen.js               # Biometric login
│   ├── DashboardScreen.js          # Task display + verification
│   ├── ConfirmationScreen.js       # Success confirmation
│   └── AdminReportScreen.js        # Reports & audit
│
├── services/
│   ├── BiometricService.js         # expo-local-authentication
│   ├── LocationService.js          # expo-location
│   ├── SpeechService.js            # expo-speech (Nepali TTS)
│   ├── FirebaseService.js          # Firestore operations
│   └── AIService.js                # Gemini integration
│
├── components/
│   ├── Button.js                   # Reusable button
│   ├── Card.js                     # Info container
│   ├── Header.js                   # App header with branding
│   └── Alert.js                    # Status messages
│
├── utils/
│   └── helpers.js                  # Utility functions
│
└── assets/
    ├── icon.png                    # App icon (optional)
    └── splash.png                  # Splash screen (optional)
```

---

## 🔑 Key Technologies

| Layer | Technology |
|-------|-----------|
| **Framework** | React Native + Expo 50+ |
| **Navigation** | Expo Router / React Navigation |
| **Authentication** | expo-local-authentication (Biometric) |
| **Location** | expo-location (GPS) |
| **Speech** | expo-speech (Nepali TTS) |
| **Backend** | Firebase (Firestore + Auth) |
| **AI** | Google Generative AI (Gemini 1.5 Flash) |
| **Styling** | StyleSheet + NativeWind (optional) |
| **Date Formatting** | date-fns |

---

## 💻 Code Implementation Details

### Authentication Flow

```javascript
// BiometricService
const authenticated = await BiometricService.authenticate();

// Look up in Firebase
const staff = await FirebaseService.getStaffByDeviceId(deviceId);

// Navigate to dashboard with staff data
navigation.navigate("dashboard", { staffId: staff.id, staffData: staff });
```

### AI Translation to Nepali

```javascript
// AIService using Gemini 1.5 Flash
const nepaliTask = await AIService.simplifyTaskToNepali(englishTask);

// Output: "ब्लक 'ए' को सबै झिलमिली बन्द गर्नुस्"
```

### Voice Output

```javascript
// SpeechService
await SpeechService.speakNepali(nepaliTask);

// Triggers TTS with:
// - language: 'ne-NP'
// - pitch: 1.0
// - rate: 0.75 (slower for clarity)
```

### Location + Verification Logging

```javascript
// Get GPS
const location = await LocationService.getCurrentLocation();

// Create log entry
const logEntry = createLogEntry({
  staffId,
  name,
  status: "Verified_Consent",
  coords: location,
});

// Save to Firestore
await FirebaseService.logVerification(logEntry);
```

### Monthly Audit Report

```javascript
// Generate JSON audit
const report = generateAuditJSON(monthlyLogs);

// Output:
// {
//   "totalRecords": 156,
//   "summary": {
//     "verifiedCount": 150,
//     "failedCount": 6
//   },
//   "records": [...]
// }
```

---

## 🎨 UI/UX Design

### Color Scheme (Enterprise Blue/White)
- **Primary**: `#1e3a8a` (Dark Blue)
- **Secondary**: `#e5e7eb` (Light Gray)
- **Success**: `#059669` (Green)
- **Danger**: `#dc2626` (Red)
- **Background**: `#f9fafb` (Off-White)

### Accessibility Features
- Large touch targets (Min 48px)
- High contrast text
- Minimal text (Low-literacy friendly)
- Large icons/symbols
- Clear visual hierarchy

---

## 📱 Testing Checklist

- [ ] Fingerprint authentication works
- [ ] Face ID authentication works
- [ ] GPS location retrieves correctly
- [ ] Nepali text-to-speech plays
- [ ] Firebase logs appear in console
- [ ] Gemini API responds with Nepali
- [ ] Admin report generates JSON
- [ ] UI renders on small screens

---

## 🚨 Common Issues & Fixes

### Issue: "Biometric not available"
**Fix**: Enable biometric in device settings or use Expo Go on physical device

### Issue: "Firebase credentials not found"
**Fix**: Check `.env` file and restart Expo server

### Issue: "Gemini API key invalid"
**Fix**: Verify API key at [Google AI Studio](https://ai.google.dev/)

### Issue: "GPS location null"
**Fix**: Grant location permission in app settings (test on physical device)

### Issue: "Nepali text shows as ???"
**Fix**: Ensure device supports Nepali fonts (most modern devices do)

---

## 🔒 Security & Privacy

✅ **Biometric Data**: Never leaves device  
✅ **Location Purpose**: Workplace accountability only  
✅ **Data Retention**: Configurable per institutional policy  
✅ **Audit Trail**: Complete logging for compliance  
✅ **Encryption**: Firebase uses TLS for all data in transit  

---

## 📊 15-Hour Breakdown

| Hour | Task |
|------|------|
| 1-2 | Environment setup, API keys |
| 3-6 | Firebase database creation |
| 7-9 | Core screens development |
| 10-12 | Services & integration |
| 13-14 | Styling & UI polish |
| 15 | Testing & deployment prep |

---

## 🎓 Educational Value (7th Sem BIM Project)

This project demonstrates:

1. **Mobile Architecture**: Layered system design (Hardware → Network → Intelligence → Business)
2. **Component-Based Development**: Reusable React components
3. **API Integration**: Firebase, Google Gemini, device APIs
4. **State Management**: React Hooks (useState, useEffect)
5. **Error Handling**: Graceful fallbacks & user feedback
6. **Database Design**: Firestore collections & documents
7. **Authentication**: Biometric + device mapping
8. **Localization**: Nepali NLP with AI
9. **Real-time Sync**: Firebase listeners
10. **User Privacy**: Informed consent & data transparency

---

## 📞 Support & Documentation

- [Expo Documentation](https://docs.expo.dev/)
- [Firebase Console](https://console.firebase.google.com/)
- [Google Generative AI](https://ai.google.dev/)
- [React Native Docs](https://reactnative.dev/)

---

## 📝 License

MIT - Built for TechLeadHers & BIM Educational Project

---

**Made with ❤️ for Institutional Accountability & Informed Consent**

*Last Updated: April 3, 2026*
