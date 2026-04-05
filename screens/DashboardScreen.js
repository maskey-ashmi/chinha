/**
 * Dashboard Screen (The 'Chinha' Flow)
 * Screen 2: Display assigned task, Nepali translation, and verification
 */

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  Pressable,
} from "react-native";
import Button from "../components/Button";
import InAppAlert from "../components/Alert";
import Header from "../components/Header";
import Card from "../components/Card";
import SpeechService from "../services/SpeechService";
import LocationService from "../services/LocationService";
import FirebaseService from "../services/FirebaseService";
import AIService from "../services/AIService";
import { createLogEntry } from "../utils/helpers";

export default function DashboardScreen({ route, navigation }) {
  const { staffId, staffData } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [alert, setAlert] = useState(null);
  const [taskInfo, setTaskInfo] = useState(null);
  const [nepaliTask, setNepaliTask] = useState(null);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    loadTaskData();
  }, [staffId]);

  const loadTaskData = async () => {
    try {
      setLoading(true);
      if (!staffData) {
        setAlert({
          type: "error",
          title: "Data Error",
          message: "Staff data not available",
        });
        return;
      }

      const task = {
        english: staffData.assignedTask || "No task assigned",
        role: staffData.role || "Staff",
      };
      setTaskInfo(task);

      if (AIService.isAvailable()) {
        const nepaliText = await AIService.simplifyTaskToNepali(task.english);
        setNepaliTask(nepaliText);
      } else {
        setNepaliTask("काम पूरा गर्नु होस्");
      }
    } catch (error) {
      console.error("Load task error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAudio = async () => {
    if (!nepaliTask) return;
    try {
      setSpeaking(true);
      await SpeechService.speakNepali(nepaliTask);
      setTimeout(() => setSpeaking(false), 2000);
    } catch (error) {
      console.error("Audio error:", error);
      setAlert({
        type: "warning",
        title: "Audio",
        message: "Audio not available on this device or language not supported",
      });
      setSpeaking(false);
    }
  };

  const handleSweekar = async () => {
    if (!staffData || !staffId) {
      setAlert({
        type: "error",
        title: "Session error",
        message: "Missing staff information. Please sign in again.",
      });
      return;
    }

    setVerifying(true);
    try {
      const location = await LocationService.getCurrentLocation();
      
      if (!location) {
        throw new Error("Could not get location");
      }

      const logEntry = createLogEntry({
        staffId,
        name: staffData.name,
        role: staffData.role,
        status: "Verified_Consent",
        taskEnglish: taskInfo?.english,
        taskNepali: nepaliTask,
        coords: location,
      });

      const logId = await FirebaseService.logVerification(logEntry);
      if (!logId) throw new Error("Failed to save verification");

      navigation.navigate("confirmation", { logEntry, logId });
    } catch (error) {
      console.error("Verification error:", error);
      setAlert({
        type: "error",
        title: "Verification Error",
        message: error.message || "Verification failed. Please try again.",
      });
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1e3a8a" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={`Welcome, ${staffData?.name?.split(" ")[0]}`}
        subtitle={staffData?.role}
      />

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Step 1: Read Task */}
          <Card>
            <View style={styles.stepHeader}>
              <Text style={styles.stepNumber}>📋</Text>
              <Text style={styles.stepText}>Your Task</Text>
            </View>
            <Text style={styles.taskText}>{taskInfo?.english}</Text>
          </Card>

          {/* Step 2: Audio */}
          <Card>
            <View style={styles.stepHeader}>
              <Text style={styles.stepNumber}>🎵</Text>
              <Text style={styles.stepText}>Listen in Nepali</Text>
            </View>
            <Pressable
              style={[
                styles.audioButton,
                speaking && styles.audioButtonActive,
              ]}
              onPress={handlePlayAudio}
              disabled={speaking || !nepaliTask}
            >
              <Text style={styles.audioButtonText}>
                {speaking ? "▶️ Playing..." : "🔊 Play Audio"}
              </Text>
            </Pressable>
            <Text style={styles.nepaliText}>{nepaliTask}</Text>
          </Card>

          {/* Step 3: Verify */}
          <Card>
            <View style={styles.stepHeader}>
              <Text style={styles.stepNumber}>✅</Text>
              <Text style={styles.stepText}>Accept & Verify</Text>
            </View>
            <Text style={styles.acceptText}>
              Tap "Sweekar" to accept this task and record your location.
            </Text>
          </Card>

          {alert && (
            <InAppAlert
              type={alert.type}
              title={alert.title}
              message={alert.message}
              onDismiss={() => setAlert(null)}
            />
          )}

          {/* Main Action Button */}
          <Button
            title={verifying ? "Processing..." : "Sweekar - Accept"}
            onPress={handleSweekar}
            loading={verifying}
            disabled={verifying}
            size="large"
            variant="primary"
            style={{ marginVertical: 20 }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollView: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  stepHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  stepNumber: { fontSize: 28, marginRight: 12 },
  stepText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e3a8a",
  },
  taskText: {
    fontSize: 16,
    color: "#374151",
    lineHeight: 24,
    fontWeight: "600",
  },
  audioButton: {
    backgroundColor: "#1e3a8a",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  audioButtonActive: { backgroundColor: "#1e40af" },
  audioButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  nepaliText: {
    fontSize: 20,
    color: "#059669",
    fontWeight: "600",
    textAlign: "center",
    padding: 12,
    backgroundColor: "#f0fdf4",
    borderRadius: 8,
  },
  acceptText: {
    fontSize: 14,
    color: "#6b7280",
    lineHeight: 20,
  },
});
