# ⚡ QUICK START CARD

## 🚀 Get Chinha-Verify Running in 30 Minutes

---

### **STEP 1: Install Dependencies** (2 min)
```bash
cd c:\TechLeadHers\lastttt\hackathon
npm install
```

### **STEP 2: Get API Keys** (5 min)

**Firebase:** https://console.firebase.google.com/
- Create project → Add Web App → Copy config

**Gemini:** https://ai.google.dev/
- Click "Get API Key" → Copy key

### **STEP 3: Configure Environment** (3 min)
```bash
cp .env.example .env
# Edit .env and add your 7 API keys
```

### **STEP 4: Setup Firebase** (8 min)
1. Create Firestore database
2. Create `/staff` collection
3. Add document with `deviceId: "test_device_123"`
4. Add: `name`, `role`, `assignedTask`, `email`, `phone`

### **STEP 5: Run App** (2 min)
```bash
npm start
# Scan QR code with Expo Go app
```

### **STEP 6: Test** (10 min)
- Tap to verify with biometric
- See Nepali translation
- Click "Sweekar" to accept
- Grant location permission
- Check Firebase logs

---

## 📱 What You'll See

```
SCREEN 1: AUTH
├─ "Tap to Verify" button
├─ Use fingerprint/face
└─ Device ID lookup

SCREEN 2: DASHBOARD
├─ Your name & role
├─ English task
├─ Nepali translation
├─ Listen button (🔊)
└─ "Sweekar" button

SCREEN 3: CONFIRMATION
├─ Success message
├─ Your coordinates
├─ Log reference ID
└─ Return button

ADMIN: REPORTS
├─ View all logs
├─ See statistics
└─ Generate audit
```

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `App.js` | Navigation setup |
| `.env` | Your API keys |
| `firebaseConfig.js` | Firebase init |
| `screens/` | UI screens |
| `services/` | Business logic |
| `components/` | UI pieces |

---

## 🐛 Common Issues

**"Biometric not available"**
→ Use physical device, not emulator

**"Firebase credentials invalid"**
→ Check .env file

**"No staff found"**
→ Add your device ID to Firebase

**"Location null"**
→ Grant permission in app

---

## 📚 Full Documentation

- **README.md** - Complete overview
- **SETUP.md** - Detailed setup
- **ARCHITECTURE.md** - System design
- **TIMELINE.md** - 24-hour plan

---

## ✅ Success Checklist

- [ ] npm install completed
- [ ] API keys obtained
- [ ] .env file created & filled
- [ ] Firebase collections created
- [ ] npm start runs without errors
- [ ] App loads in Expo Go
- [ ] Biometric works
- [ ] Task displays in Nepali
- [ ] Audio plays
- [ ] Firebase shows new logs

---

## 🎉 You're Done!

You now have a fully functional institutional staff verification app!

**Next:** Read README.md for complete documentation.

---

*Made with ❤️ for TechLeadHers*

**Questions?** → Check documentation files
**Ready?** → `npm start` and scan QR code!
