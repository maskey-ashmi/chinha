/**
 * Firebase Service
 * Handles all Firestore database operations
 */

import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Helper to check Firebase availability
const isFirebaseAvailable = () => {
  if (!db) {
    console.error("Firebase is not initialized. Please configure your Firebase credentials.");
    return false;
  }
  return true;
};

export const FirebaseService = {
  /**
   * Find staff member by device ID
   * @param {string} deviceId - Device identifier
   * @returns {object} Staff document or null
   */
  async getStaffByDeviceId(deviceId) {
    try {
      if (!isFirebaseAvailable()) return null;
      
      const staffCollection = collection(db, "staff");
      const q = query(staffCollection, where("deviceId", "==", deviceId));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        console.warn("No staff found with device ID:", deviceId);
        return null;
      }

      const document = querySnapshot.docs[0];
      return {
        id: document.id,
        ...document.data(),
      };
    } catch (error) {
      console.error("Get staff by device ID error:", error);
      return null;
    }
  },

  /**
   * Get staff member by ID
   * @param {string} staffId - Staff document ID
   * @returns {object} Staff document or null
   */
  async getStaffById(staffId) {
    try {
      if (!isFirebaseAvailable()) return null;
      
      const docRef = doc(db, "staff", staffId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...docSnap.data(),
        };
      }
      return null;
    } catch (error) {
      console.error("Get staff by ID error:", error);
      return null;
    }
  },

  /**
   * Log verification event
   * @param {object} logData - Log information
   */
  async logVerification(logData) {
    try {
      if (!isFirebaseAvailable()) return null;
      
      const logsCollection = collection(db, "logs");
      const docRef = await addDoc(logsCollection, {
        ...logData,
        timestamp: serverTimestamp(),
        createdAt: new Date().toISOString(),
      });

      console.log("Verification logged with ID:", docRef.id);
      return docRef.id;
    } catch (error) {
      console.error("Log verification error:", error);
      return null;
    }
  },

  /**
   * Get all verification logs
   * @param {string} staffId - Optional filter by staff ID
   */
  async getAllLogs(staffId = null) {
    try {
      if (!isFirebaseAvailable()) return [];

      const logsCollection = collection(db, "logs");
      const q = staffId
        ? query(logsCollection, where("staffId", "==", staffId))
        : query(logsCollection);

      const querySnapshot = await getDocs(q);
      const logs = [];

      querySnapshot.forEach((doc) => {
        logs.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      return logs;
    } catch (error) {
      console.error("Get logs error:", error);
      return [];
    }
  },

  /**
   * Get logs for current month
   */
  async getMonthlyLogs() {
    try {
      if (!isFirebaseAvailable()) return [];

      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const logsCollection = collection(db, "logs");
      const q = query(
        logsCollection,
        where("createdAt", ">=", startOfMonth.toISOString()),
        where("createdAt", "<=", endOfMonth.toISOString())
      );

      const querySnapshot = await getDocs(q);
      const logs = [];

      querySnapshot.forEach((doc) => {
        logs.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      return logs;
    } catch (error) {
      console.error("Get monthly logs error:", error);
      return [];
    }
  },

  /**
   * Get all staff members
   */
  async getAllStaff() {
    try {
      if (!isFirebaseAvailable()) return [];

      const staffCollection = collection(db, "staff");
      const querySnapshot = await getDocs(staffCollection);
      const staff = [];

      querySnapshot.forEach((doc) => {
        staff.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      return staff;
    } catch (error) {
      console.error("Get all staff error:", error);
      return [];
    }
  },

  /**
   * Update staff document
   */
  async updateStaff(staffId, updates) {
    try {
      if (!isFirebaseAvailable()) return false;

      const docRef = doc(db, "staff", staffId);
      await updateDoc(docRef, updates);
      console.log("Staff updated:", staffId);
      return true;
    } catch (error) {
      console.error("Update staff error:", error);
      return false;
    }
  },

  /**
   * Cache staff data locally
   */
  async cacheStaffData(staffId, staffData) {
    try {
      await AsyncStorage.setItem(
        `staff_${staffId}`,
        JSON.stringify(staffData)
      );
    } catch (error) {
      console.warn("Cache staff data error:", error);
    }
  },

  /**
   * Get cached staff data
   */
  async getCachedStaffData(staffId) {
    try {
      const data = await AsyncStorage.getItem(`staff_${staffId}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.warn("Get cached staff error:", error);
      return null;
    }
  },

  /**
   * Cache staff profile keyed by device ID (for offline / fast reopen after lookup)
   */
  async cacheStaffByDeviceId(deviceId, staffData) {
    try {
      if (!deviceId || !staffData) return;
      await AsyncStorage.setItem(
        `@chinha_staff_device_${deviceId}`,
        JSON.stringify(staffData)
      );
    } catch (error) {
      console.warn("Cache staff by device error:", error);
    }
  },

  /**
   * Last known staff profile for this device (when Firestore is unreachable)
   */
  async getCachedStaffByDeviceId(deviceId) {
    try {
      if (!deviceId) return null;
      const data = await AsyncStorage.getItem(`@chinha_staff_device_${deviceId}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.warn("Get cached staff by device error:", error);
      return null;
    }
  },
};

export default FirebaseService;
