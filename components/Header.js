/**
 * Header Component
 * App header with branding. Optional: 5 quick taps on title opens admin area (demo).
 */

import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
} from "react-native";

const ADMIN_TAP_THRESHOLD = 5;
const ADMIN_TAP_RESET_MS = 2500;

const Header = ({
  title,
  subtitle = null,
  backgroundColor = "#1e3a8a",
  onSecretAdminAccess = null,
}) => {
  const tapCountRef = useRef(0);
  const resetTimerRef = useRef(null);

  const handleTitlePress = () => {
    if (!onSecretAdminAccess) return;

    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    tapCountRef.current += 1;

    if (tapCountRef.current >= ADMIN_TAP_THRESHOLD) {
      tapCountRef.current = 0;
      onSecretAdminAccess();
      return;
    }

    resetTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0;
    }, ADMIN_TAP_RESET_MS);
  };

  return (
    <SafeAreaView style={[styles.header, { backgroundColor }]}>
      <View style={styles.content}>
        {onSecretAdminAccess ? (
          <Pressable onPress={handleTitlePress} accessibilityRole="header">
            <Text style={styles.title}>{title}</Text>
          </Pressable>
        ) : (
          <Text style={styles.title}>{title}</Text>
        )}
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  content: {
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffff",
  },
  subtitle: {
    fontSize: 14,
    color: "#e0e7ff",
    marginTop: 4,
  },
});

export default Header;
