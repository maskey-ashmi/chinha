/**
 * Landing/Auth Screen
 * Screen 1: Initial biometric authentication
 */

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";
import Button from "../components/Button";
import Alert from "../components/Alert";
import Header from "../components/Header";
import Card from "../components/Card";
import BiometricService from "../services/BiometricService";
import FirebaseService from "../services/FirebaseService";
import { getDeviceId } from "../utils/helpers";

export default function AuthScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [alert, setAlert] = useState(null);
  const [deviceId, setDeviceId] = useState(null);

  useEffect(() => {
    checkBiometric();
    getDebugDeviceId();
  }, []);

  const getDebugDeviceId = async () => {
    try {
      const id = await getDeviceId();
      setDeviceId(id);
    } catch (error) {
      console.error("Error getting device ID:", error);
    }
  };

  const checkBiometric = async () => {
    try {
      const available = await BiometricService.isBiometricAvailable();
      setBiometricAvailable(available);

      if (!available) {
        setAlert({
          type: "warning",
          title: "Biometric Not Available",
          message:
            "Fingerprint or Face ID is not available on this device. Please set it up in device settings.",
        });
      }
    } catch (error) {
      console.error("Biometric check error:", error);
      setAlert({
        type: "error",
        title: "Error",
        message: "Failed to check biometric availability",
      });
    }
  };

  const handleAuthenticate = async () => {
    if (!biometricAvailable) {
      setAlert({
        type: "error",
        title: "Biometric Not Available",
        message: "Please enable biometric authentication in device settings.",
      });
      return;
    }

    setLoading(true);

    try {
      // Authenticate using biometric
      const authenticated = await BiometricService.authenticate();

      if (!authenticated) {
        setAlert({
          type: "error",
          title: "Authentication Failed",
          message: "Biometric authentication failed. Please try again.",
        });
        setLoading(false);
        return;
      }

      // Get device ID
      const deviceId = await getDeviceId();

      let staff = await FirebaseService.getStaffByDeviceId(deviceId);
      let usedCache = false;

      if (!staff) {
        const cached = await FirebaseService.getCachedStaffByDeviceId(
          deviceId
        );
        if (cached && cached.id) {
          staff = cached;
          usedCache = true;
        }
      }

      if (!staff) {
        console.log("Device ID:", deviceId);
        setAlert({
          type: "error",
          title: "Staff Not Found",
          message:
            `Your device (${deviceId.substring(0, 16)}...) is not registered. Contact admin with this ID.`,
        });
        setLoading(false);
        return;
      }

      await FirebaseService.cacheStaffData(staff.id, staff);
      await FirebaseService.cacheStaffByDeviceId(deviceId, staff);

      navigation.navigate("dashboard", {
        staffId: staff.id,
        staffData: staff,
        fromCache: usedCache,
      });
    } catch (error) {
      console.error("Authentication error:", error);
      setAlert({
        type: "error",
        title: "Error",
        message:
          error.message || "An error occurred during authentication.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="Chinha-Verify"
        subtitle="Staff Verification System"
        onSecretAdminAccess={() => navigation.navigate("adminLogin")}
      />

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Logo/Icon Area */}
          <View style={styles.logoArea}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>✓</Text>
            </View>
            <Text style={styles.appName}>Chinha-Verify</Text>
          </View>

          {/* Status Card */}
          <Card>
            <Text style={styles.statusLabel}>Status</Text>
            <View style={styles.statusRow}>
              <View style={styles.statusIndicator(biometricAvailable)} />
              <Text style={styles.statusText}>
                {biometricAvailable
                  ? "Biometric Ready"
                  : "Biometric Not Available"}
              </Text>
            </View>
          </Card>

          {/* Alert Messages */}
          {alert && (
            <Alert
              type={alert.type}
              title={alert.title}
              message={alert.message}
              onDismiss={() => setAlert(null)}
            />
          )}

          {/* Instructions Card */}
          <Card>
            <Text style={styles.instructions}>
              📋 Tap the button below to verify your identity using your
              fingerprint or face.
            </Text>
            <Text style={styles.subInstructions}>
              This helps us maintain security and accountability in our
              workplace.
            </Text>
          </Card>

          {/* Main Verification Button */}
          <View style={styles.buttonContainer}>
            <Button
              title={loading ? "Verifying..." : "Tap to Verify"}
              onPress={handleAuthenticate}
              loading={loading}
              disabled={!biometricAvailable || loading}
              size="large"
              variant="primary"
            />
          </View>

          {/* Information */}
          <Card>
            <Text style={styles.infoTitle}>ℹ️ Debug Info</Text>
            <Text style={[styles.infoText, { fontSize: 11, fontFamily: "monospace" }]}>
              Device ID: {deviceId ? deviceId.substring(0, 12) + "..." : "Loading..."}
            </Text>
            <Text style={styles.infoText}>
              (Copy the Device ID shown in console logs)
            </Text>
          </Card>

          {/* Information */}
          <Card>
            <Text style={styles.infoTitle}>ℹ️ Information</Text>
            <Text style={styles.infoText}>
              • Your biometric data is never stored on cloud servers
            </Text>
            <Text style={styles.infoText}>
              • Only verification logs are recorded for attendance
            </Text>
            <Text style={styles.infoText}>
              • You have the right to know what data is collected
            </Text>
          </Card>

          {/* Admin Login Button */}
          <Button
            title="🔐 Admin Login"
            onPress={() => navigation.navigate("adminLogin")}
            variant="secondary"
            size="medium"
            style={styles.adminButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  adminButton: {
    marginTop: 20,
    marginBottom: 20,
  },
  logoArea: {
    alignItems: "center",
    marginVertical: 32,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#1e3a8a",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  logoText: {
    fontSize: 48,
    color: "#ffffff",
    fontWeight: "bold",
  },
  appName: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1e3a8a",
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    color: "#6b7280",
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusIndicator: (active) => ({
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: active ? "#10b981" : "#ef4444",
    marginRight: 8,
  }),
  statusText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#374151",
  },
  instructions: {
    fontSize: 16,
    lineHeight: 24,
    color: "#374151",
    marginBottom: 12,
    fontWeight: "500",
  },
  subInstructions: {
    fontSize: 14,
    color: "#6b7280",
    lineHeight: 20,
  },
  buttonContainer: {
    marginVertical: 24,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 8,
    lineHeight: 20,
  },
});
