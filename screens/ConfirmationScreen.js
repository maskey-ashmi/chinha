/**
 * Confirmation Screen - REDESIGNED
 * Shows success with minimal text, maximum icons
 */

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
} from "react-native";
import Button from "../components/Button";
import Header from "../components/Header";
import { formatCoordinates } from "../utils/helpers";

export default function ConfirmationScreen({ route, navigation }) {
  const { logEntry, logId } = route.params || {};
  const coords = logEntry?.coords;

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="✓ Success"
        subtitle="Verification Complete"
        backgroundColor="#059669"
      />

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Big Success Icon */}
          <View style={styles.successIconLarge}>
            <Text style={styles.checkmarkLarge}>✓</Text>
          </View>

          {/* Thank You Message */}
          <Text style={styles.thankYou}>आपको स्वीकृति दर्ज गरिएको छ</Text>
          <Text style={styles.thankYouEn}>Your consent recorded</Text>

          {/* Info Cards - Icon Based */}
          <View style={styles.infoContainer}>
            {/* Person Info */}
            <View style={styles.infoCard}>
              <Text style={styles.infoIcon}>👤</Text>
              <Text style={styles.infoLabel}>{logEntry?.name || "Staff"}</Text>
              <Text style={styles.infoSubtitle}>{logEntry?.role}</Text>
            </View>

            {/* Location Info */}
            {coords && (
              <View style={styles.infoCard}>
                <Text style={styles.infoIcon}>📍</Text>
                <Text style={styles.infoLabel}>
                  {formatCoordinates(coords.latitude, coords.longitude)}
                </Text>
                <Text style={styles.infoSubtitle}>
                  ±{coords.accuracy?.toFixed(0) || "?"} m
                </Text>
              </View>
            )}

            {/* Time Info */}
            <View style={styles.infoCard}>
              <Text style={styles.infoIcon}>🕐</Text>
              <Text style={styles.infoLabel}>
                {new Date().toLocaleTimeString()}
              </Text>
              <Text style={styles.infoSubtitle}>
                {new Date().toLocaleDateString()}
              </Text>
            </View>

            {/* Reference Info */}
            {logId && (
              <View style={styles.infoCard}>
                <Text style={styles.infoIcon}>📄</Text>
                <Text style={styles.infoLabel}>Reference</Text>
                <Text
                  style={[styles.infoSubtitle, styles.monospace]}
                  selectable
                >
                  {logId.substring(0, 12)}...
                </Text>
              </View>
            )}
          </View>

          {/* Privacy Notice - Simple */}
          <View style={styles.privacyBox}>
            <Text style={styles.privacyIcon}>🔒</Text>
            <Text style={styles.privacyText}>
              Your data is secure and used only for workplace accountability
            </Text>
          </View>

          {/* Return Home Button */}
          <Button
            title="🏠 Return to Home"
            onPress={() => navigation.navigate("auth")}
            size="large"
            variant="primary"
            style={{ marginTop: 20 }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ecfdf5" },
  scrollView: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  successIconLarge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#059669",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 24,
    marginTop: 20,
  },
  checkmarkLarge: { fontSize: 60, color: "white" },
  thankYou: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#059669",
    textAlign: "center",
    marginBottom: 8,
  },
  thankYouEn: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 32,
  },
  infoContainer: { marginVertical: 20 },
  infoCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "column",
    alignItems: "center",
    borderLeftWidth: 4,
    borderLeftColor: "#059669",
  },
  infoIcon: { fontSize: 32, marginBottom: 8 },
  infoLabel: { fontSize: 18, fontWeight: "bold", color: "#1e3a8a" },
  infoSubtitle: { fontSize: 14, color: "#6b7280", marginTop: 4 },
  monospace: { fontFamily: "monospace", fontSize: 12 },
  privacyBox: {
    backgroundColor: "#f0fdf4",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: "#059669",
  },
  privacyIcon: { fontSize: 24, marginRight: 12 },
  privacyText: {
    fontSize: 13,
    color: "#059669",
    fontWeight: "500",
    flex: 1,
    lineHeight: 20,
  },
});
