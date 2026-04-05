/**
 * Utility Functions
 * Helper functions for device ID, formatting, etc.
 */

import * as Device from "expo-device";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Get or generate unique device ID
 */
export async function getDeviceId() {
  try {
    // Check if we already have a stored device ID
    let deviceId = await AsyncStorage.getItem("@chinha_device_id");

    if (!deviceId) {
      // Generate new device ID using device information
      const deviceName = Device.deviceName || "Device";
      const deviceModel = Device.modelName || "Unknown";
      const timestamp = Date.now();

      deviceId = `${deviceName}_${deviceModel}_${timestamp}`.replace(
        /\s+/g,
        "_"
      );

      // Store for future use
      await AsyncStorage.setItem("@chinha_device_id", deviceId);
    }

    return deviceId;
  } catch (error) {
    console.error("Get device ID error:", error);
    return `device_${Date.now()}`;
  }
}

/**
 * Format timestamp to readable date string
 */
export function formatTimestamp(timestamp) {
  try {
    if (timestamp == null || timestamp === "") {
      return "—";
    }
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
      return "—";
    }
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (error) {
    return timestamp;
  }
}

/**
 * Format coordinates to readable string
 */
export function formatCoordinates(latitude, longitude) {
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    Number.isNaN(latitude) ||
    Number.isNaN(longitude)
  ) {
    return "—";
  }
  return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
}

/**
 * Generate log entry object
 */
export function createLogEntry({
  staffId,
  name,
  role,
  status,
  coords,
  taskId = null,
  taskEnglish = null,
  taskNepali = null,
}) {
  const lat = coords?.latitude;
  const lng = coords?.longitude;
  const acc =
    typeof coords?.accuracy === "number" && !Number.isNaN(coords.accuracy)
      ? coords.accuracy
      : null;

  return {
    staffId,
    name,
    role,
    status,
    timestamp: new Date().toISOString(),
    coords: {
      latitude: lat,
      longitude: lng,
      accuracy: acc,
    },
    taskId,
    taskEnglish,
    taskNepali,
    deviceInfo: {
      deviceName: Device.deviceName,
      modelName: Device.modelName,
      osVersion: Device.osVersion,
    },
  };
}

/**
 * Generate audit JSON report
 */
export function generateAuditJSON(logs) {
  const report = {
    title: "Chinha-Verify Monthly Audit Report",
    generatedAt: new Date().toISOString(),
    totalRecords: logs.length,
    summary: {
      verifiedCount: logs.filter(
        (l) => l.status === "Verified_Consent"
      ).length,
      failedCount: logs.filter(
        (l) => l.status === "Failed_Verification"
      ).length,
      pendingCount: logs.filter((l) => l.status === "Pending").length,
    },
    records: logs.map((log) => ({
      id: log.id,
      staffId: log.staffId,
      name: log.name,
      role: log.role,
      status: log.status,
      timestamp: log.timestamp,
      location:
        log.coords != null &&
        typeof log.coords.latitude === "number" &&
        typeof log.coords.longitude === "number"
          ? `${log.coords.latitude}, ${log.coords.longitude}`
          : "—",
      accuracy:
        log.coords != null && typeof log.coords.accuracy === "number"
          ? `${log.coords.accuracy}m`
          : "—",
    })),
    footer: "This is an automatically generated report from Chinha-Verify System",
  };

  return report;
}

/**
 * Check if location coordinates are within institutional boundaries
 * (Example: NCCS building area in Kathmandu)
 */
export function isWithinInstitutionalBounds(latitude, longitude) {
  // Example bounds - replace with actual institutional location
  const bounds = {
    minLat: 27.7,
    maxLat: 27.75,
    minLng: 85.3,
    maxLng: 85.35,
  };

  return (
    latitude >= bounds.minLat &&
    latitude <= bounds.maxLat &&
    longitude >= bounds.minLng &&
    longitude <= bounds.maxLng
  );
}

/**
 * Get role badge color
 */
export function getRoleColor(role) {
  const roleColors = {
    "Security Guard": "#DC2626",
    "Housekeeping Staff": "#2563EB",
    "Administrative Staff": "#7C3AED",
    "Technical Staff": "#059669",
    Manager: "#D97706",
    Supervisor: "#0891B2",
  };

  return roleColors[role] || "#6B7280";
}

/**
 * Validate email format
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text, maxLength = 50) {
  if (text == null || text === "") {
    return "";
  }
  const s = String(text);
  if (s.length <= maxLength) return s;
  return `${s.substring(0, maxLength)}...`;
}

export default {
  getDeviceId,
  formatTimestamp,
  formatCoordinates,
  createLogEntry,
  generateAuditJSON,
  isWithinInstitutionalBounds,
  getRoleColor,
  isValidEmail,
  truncateText,
};
