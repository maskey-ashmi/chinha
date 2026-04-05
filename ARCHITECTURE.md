# 🏗️ Architecture & Technical Documentation

Complete technical specification for Chinha-Verify system.

---

## System Architecture

### Layered Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  PRESENTATION LAYER                     │
│  ┌──────────────┬──────────────┬──────────────────────┐ │
│  │   AuthScreen │ DashboardScreen│AdminReportScreen  │ │
│  │  (BiometricUI)│ (Task + Audio) │   (Audit Logs)    │ │
│  └──────────────┴──────────────┴──────────────────────┘ │
├─────────────────────────────────────────────────────────┤
│                  BUSINESS LOGIC LAYER                    │
│  ┌──────────────┬──────────────┬──────────────────────┐ │
│  │ Biometric    │ Location     │ Speech Processing  │ │
│  │ Verification │ Tracking     │ (Nepali TTS)       │ │
│  └──────────────┴──────────────┴──────────────────────┘ │
├─────────────────────────────────────────────────────────┤
│                  INTELLIGENCE LAYER                      │
│  ┌──────────────────────────────────────────────────┐   │
│  │    Google Generative AI (Gemini 1.5 Flash)      │   │
│  │    - Task Translation (English → Nepali)        │   │
│  │    - Text Simplification                        │   │
│  │    - Audit Analysis                             │   │
│  └──────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────┤
│                  DATA ACCESS LAYER                       │
│  ┌──────────────┬──────────────┬──────────────────────┐ │
│  │Firebase Auth │ Firestore DB │ Realtime Listeners │ │
│  │  (Identity)  │ (Collections)│ (Sync)              │ │
│  └──────────────┴──────────────┴──────────────────────┘ │
├─────────────────────────────────────────────────────────┤
│                  HARDWARE LAYER                          │
│  ┌──────────────┬──────────────┬──────────────────────┐ │
│  │ Biometric    │ GPS/Location │ Speaker/Audio       │ │
│  │ Sensor       │ Sensor       │ Output              │ │
│  └──────────────┴──────────────┴──────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

### Verification Flow

```
USER OPENS APP
     ↓
[AuthScreen] → BiometricService.authenticate()
     ↓
Device Biometric Auth (Fingerprint/FaceID)
     ↓
Authentication Success?
     ├─ NO → Show Alert, Retry
     └─ YES → Continue
     ↓
Get Device ID (stored in AsyncStorage)
     ↓
FirebaseService.getStaffByDeviceId(deviceId)
     ↓
Query Firestore /staff collection
     ↓
Staff Found?
     ├─ NO → Error Alert, Return to Auth
     └─ YES → Continue with Staff Data
     ↓
[DashboardScreen] Display:
     ├─ Staff Name & Role
     ├─ Assigned Task (English)
     └─ AI Processing...
     ↓
AIService.simplifyTaskToNepali(englishTask)
     ↓
Send to Gemini API (with NLP prompt)
     ↓
Receive Simplified Nepali Text
     ↓
SpeechService.speakNepali(text)
     ↓
User Hears Task Audio
     ↓
User Presses "Sweekar (Accept)"
     ↓
LocationService.getCurrentLocation()
     ↓
Acquire GPS Coordinates
     ↓
createLogEntry() with all data
     ↓
FirebaseService.logVerification(logEntry)
     ↓
Write to /logs collection in Firestore
     ↓
[ConfirmationScreen] Show Success
     ↓
Display Verification Details
     ↓
Option to Return or Access Admin Reports
```

---

## Database Schema

### Firestore Collections

#### `/staff` Collection

```javascript
{
  id: "staff_001",  // Document ID
  data: {
    name: "Ram Bahadur",                          // String
    role: "Security Guard",                       // String
    deviceId: "device_xyz_123",                   // String (LOOKUP KEY)
    assignedTask: "Ensure all windows locked...", // String
    email: "ram@example.com",                     // String
    phone: "9841234567",                          // String
    active: true,                                 // Boolean
    createdAt: "2026-01-15",                      // String (ISO Date)
    department: "Security",                       // String (Optional)
    supervisor: "John Doe",                       // String (Optional)
    lastVerification: "2026-04-03T10:30:00Z",     // String (Optional)
  }
}
```

#### `/logs` Collection

```javascript
{
  id: "log_123456",  // Auto-generated Document ID
  data: {
    staffId: "staff_001",                    // String (FK to /staff)
    name: "Ram Bahadur",                     // String (Denormalized)
    role: "Security Guard",                  // String (Denormalized)
    status: "Verified_Consent",              // String (Enum)
    timestamp: "2026-04-03T10:30:00Z",       // String (ISO)
    createdAt: "2026-04-03T10:30:00Z",       // String (Server)
    coords: {
      latitude: 27.7173,                     // Number
      longitude: 85.3240,                    // Number
      accuracy: 5.5                          // Number (meters)
    },
    taskId: null,                            // String or null
    deviceInfo: {
      deviceName: "Pixel 6",                 // String
      modelName: "Pixel",                    // String
      osVersion: "13"                        // String
    }
  }
}
```

---

## API Integration

### Google Generative AI (Gemini)

#### Endpoint
```
https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
```

#### Request Example

```json
{
  "contents": [{
    "parts": [{
      "text": "Simplify this task into one sentence of basic Nepali: 'Ensure all windows in Block A are locked before 6 PM.'"
    }]
  }],
  "systemInstruction": {
    "parts": [{
      "text": "You are a translator specializing in simple, spoken Nepali for low-literacy audiences."
    }]
  }
}
```

#### Response Example

```json
{
  "candidates": [{
    "content": {
      "parts": [{
        "text": "ब्लक 'ए' को सबै झिलमिली बन्द गर्नुस्"
      }]
    }
  }]
}
```

---

## Firebase Firestore Queries

### Query 1: Get Staff by Device ID

```javascript
const q = query(
  collection(db, "staff"),
  where("deviceId", "==", deviceId)
);
const snapshot = await getDocs(q);
const staff = snapshot.docs[0]?.data();
```

### Query 2: Get All Logs for Staff

```javascript
const q = query(
  collection(db, "logs"),
  where("staffId", "==", staffId)
);
const snapshot = await getDocs(q);
const logs = snapshot.docs.map(doc => doc.data());
```

### Query 3: Get Monthly Logs

```javascript
const startOfMonth = new Date(year, month, 1);
const endOfMonth = new Date(year, month + 1, 0);

const q = query(
  collection(db, "logs"),
  where("createdAt", ">=", startOfMonth.toISOString()),
  where("createdAt", "<=", endOfMonth.toISOString())
);
```

---

## Component Hierarchy

```
App (NavigationContainer)
├── Stack Navigator
│   ├── AuthScreen
│   │   └── Header
│   │   └── Card
│   │   └── Button
│   │   └── Alert
│   │
│   ├── DashboardScreen
│   │   └── Header
│   │   └── Card (Profile)
│   │   └── Card (Task)
│   │   └── Button (Play Audio)
│   │   └── Button (Sweekar)
│   │   └── Alert
│   │
│   ├── ConfirmationScreen
│   │   └── Header
│   │   └── Card (Details)
│   │   └── Card (Location)
│   │   └── Button (Return)
│   │
│   └── AdminReportScreen
│       └── Header
│       └── Card (Summary)
│       └── Button (Generate Audit)
│       └── FlatList (LogItem)
│       └── Alert
```

---

## State Management

### Local State (useState)

```javascript
// AuthScreen
const [loading, setLoading] = useState(false);
const [biometricAvailable, setBiometricAvailable] = useState(false);
const [alert, setAlert] = useState(null);

// DashboardScreen
const [taskInfo, setTaskInfo] = useState(null);
const [nepaliTask, setNepaliTask] = useState(null);
const [speaking, setSpeaking] = useState(false);

// AdminReportScreen
const [logs, setLogs] = useState([]);
const [activeTab, setActiveTab] = useState("current");
```

### Local Storage (AsyncStorage)

```javascript
// Device ID storage
await AsyncStorage.setItem("@chinha_device_id", deviceId);
const savedDeviceId = await AsyncStorage.getItem("@chinha_device_id");

// Staff data caching
await AsyncStorage.setItem(`staff_${staffId}`, JSON.stringify(staffData));
```

### Context (Optional for larger apps)

```javascript
// Could implement:
// - AuthContext (Current user)
// - ThemeContext (Dark mode)
// - NotificationContext (Alerts)
```

---

## Error Handling Strategy

### Authentication Errors

```javascript
try {
  const authenticated = await BiometricService.authenticate();
  if (!authenticated) {
    setAlert({
      type: "error",
      title: "Authentication Failed",
      message: "Biometric authentication failed. Please try again."
    });
  }
} catch (error) {
  setAlert({
    type: "error",
    title: "Error",
    message: error.message
  });
}
```

### Firebase Errors

```javascript
try {
  const staff = await FirebaseService.getStaffByDeviceId(deviceId);
  if (!staff) {
    // Staff not found
    setAlert({
      type: "error",
      title: "Staff Not Found",
      message: "Your device is not registered"
    });
    return;
  }
} catch (error) {
  // Firebase connection error
  console.error("Firebase error:", error);
}
```

### AI API Errors

```javascript
try {
  const nepaliText = await AIService.simplifyTaskToNepali(task);
} catch (error) {
  // Fallback to default Nepali
  setNepaliTask("काम पूरा गर्नु होस्");
  console.warn("AI error, using fallback:", error);
}
```

---

## Performance Optimization

### 1. Lazy Loading
```javascript
// Only load data when needed
useEffect(() => {
  loadTaskData();  // Called on screen mount
}, [staffId]);
```

### 2. Memoization
```javascript
// Can implement useMemo for expensive calculations
const stats = useMemo(() => {
  return calculateStats(logs);
}, [logs]);
```

### 3. De-bouncing
```javascript
// For search, location queries
const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};
```

### 4. Image Optimization
```javascript
// Use optimized image sizes
<Image
  source={{ uri: "..." }}
  style={{ width: 100, height: 100 }}
  resizeMode="contain"
/>
```

---

## Security Considerations

### 1. Biometric Data
- ✅ Never stored in Firebase
- ✅ Processed by native device APIs
- ✅ Local to device only

### 2. API Keys
- ✅ Stored in `.env` file
- ✅ Git-ignored (`.gitignore`)
- ✅ Never committed to repo

### 3. Location Data
- ✅ Only recorded with explicit user consent
- ✅ Associated with specific task/verification
- ✅ Retention policy enforced

### 4. Firebase Security Rules
```json
{
  "staff": {
    ".read": ["Anyone (for lookup)"],
    ".write": ["Admin only"]
  },
  "logs": {
    ".read": ["Admin + creator"],
    ".write": ["Authenticated users"]
  }
}
```

---

## Testing Strategy

### Unit Tests
```javascript
// Test utility functions
test('formatTimestamp', () => {
  const result = formatTimestamp("2026-04-03T10:30:00Z");
  expect(result).toContain("Apr 03");
});
```

### Integration Tests
```javascript
// Test Firebase operations
test('getStaffByDeviceId', async () => {
  const staff = await FirebaseService.getStaffByDeviceId("device_xyz");
  expect(staff.name).toBe("Ram Bahadur");
});
```

### E2E Tests
```javascript
// Test complete user flow
test('Complete verification flow', async () => {
  // 1. Auth
  // 2. Load task
  // 3. Get Nepali translation
  // 4. Log location
  // 5. Verify success
});
```

---

## Deployment Pipeline

```
Development Environment
  ↓
Staging Environment (Firebase Staging DB)
  ↓
Production Environment (Firebase Production DB)
  ↓
App Store / Play Store
```

### GitHub Actions CI/CD
```yaml
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: npm install
      - run: npm test
      - run: eas build --platform android
```

---

## Monitoring & Analytics

### Firebase Analytics Events

```javascript
analytics.logEvent('biometric_success');
analytics.logEvent('task_accepted', {
  staffId: staff.id,
  taskId: task.id
});
analytics.logEvent('verification_logged', {
  latitude: coords.latitude,
  longitude: coords.longitude
});
```

### Error Tracking
```javascript
// Sentry or similar
Sentry.captureException(error);
```

---

## Scalability Considerations

### Current Capacity
- ✅ 1,000s of staff members
- ✅ 10,000s of daily logs
- ✅ Global deployment ready

### Future Scaling
- 🔄 Implement caching layer
- 🔄 Database indexing on frequently queried fields
- 🔄 Pagination for large log lists
- 🔄 CDN for static assets

---

## Compliance & Regulations

### GDPR (If European users)
- ✅ Right to access data
- ✅ Data deletion on request
- ✅ Transparent data collection

### Local Regulations
- ✅ User consent for location tracking
- ✅ Data retention policies
- ✅ Privacy documentation

---

**Last Updated**: April 3, 2026

*For questions, refer to React Native, Firebase, and Expo documentation.*
