/**
 * Admin Login Screen
 * Email/Password authentication for admin staff
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";
import Button from "../components/Button";
import Header from "../components/Header";
import Alert from "../components/Alert";

export default function AdminLoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setAlert({
        type: "warning",
        title: "Missing Fields",
        message: "Please enter both email and password",
      });
      return;
    }

    // Check Firebase initialization
    if (!auth || !db) {
      setAlert({
        type: "error",
        title: "Configuration Error",
        message: "Firebase is not properly configured. Please check your credentials and try again.",
      });
      return;
    }

    setLoading(true);
    try {
      // Sign in with Firebase
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const user = userCredential.user;

      // Verify admin role in Firestore
      const staffRef = doc(db, "staff", user.uid);
      const staffSnap = await getDoc(staffRef);

      if (!staffSnap.exists()) {
        throw new Error("Staff record not found");
      }

      const staffData = staffSnap.data();
      if (staffData.role !== "admin") {
        throw new Error("Only admins can access this area");
      }

      // Success - navigate to admin reports
      setAlert({
        type: "success",
        title: "Welcome Admin",
        message: `Logged in as ${staffData.name}`,
      });

      setTimeout(() => {
        navigation.replace("reports");
      }, 500);
    } catch (error) {
      console.error("Admin login error:", error);

      let errorMessage = "Login failed";
      if (error.code === "auth/user-not-found") {
        errorMessage = "Email not found";
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Incorrect password";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email format";
      } else if (error.code === "auth/user-disabled") {
        errorMessage = "This account has been disabled";
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Too many failed attempts. Try again later";
      } else if (error.message === "Only admins can access this area") {
        errorMessage = "Only admin staff can login here";
      } else if (error.message === "Staff record not found") {
        errorMessage = "Staff record not found. Contact administrator.";
      }

      setAlert({
        type: "error",
        title: "Login Error",
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="🔐 Admin Access"
        subtitle="Secure Login"
        backgroundColor="#dc2626"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          {alert && (
            <Alert
              type={alert.type}
              title={alert.title}
              message={alert.message}
              onDismiss={() => {
                if (alert.type !== "success") setAlert(null);
              }}
            />
          )}

          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>Institutional Admin Portal</Text>
            <Text style={styles.formSubtitle}>
              Enter your authorized admin credentials
            </Text>

            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={styles.input}
                placeholder="admin@institution.com"
                placeholderTextColor="#9ca3af"
                value={email}
                onChangeText={setEmail}
                editable={!loading}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordInputContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter password"
                  placeholderTextColor="#9ca3af"
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                  secureTextEntry={!showPassword}
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIconButton}
                >
                  <Text style={styles.eyeIcon}>
                    {showPassword ? "👁️" : "👁️‍🗨️"}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Login Button */}
            <Button
              title={loading ? "Logging in..." : "🔓 Admin Login"}
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              variant="primary"
              size="large"
              style={styles.loginButton}
            />

            {/* Back Button */}
            <Button
              title="← Back"
              onPress={() => navigation.goBack()}
              variant="secondary"
              disabled={loading}
            />
          </View>

          {/* Security Info */}
          <View style={styles.securityInfo}>
            <Text style={styles.securityIcon}>🔒</Text>
            <Text style={styles.securityText}>
              This login is restricted to authorized administrative staff only.
              All access is logged.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "space-between",
  },
  formContainer: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 24,
    marginTop: 20,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e3a8a",
    marginBottom: 8,
    textAlign: "center",
  },
  formSubtitle: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#1f2937",
    backgroundColor: "#f9fafb",
  },
  passwordInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    backgroundColor: "#f9fafb",
    paddingRight: 8,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#1f2937",
  },
  eyeIconButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  eyeIcon: {
    fontSize: 20,
  },
  loginButton: {
    marginTop: 24,
    marginBottom: 12,
  },
  securityInfo: {
    backgroundColor: "#fef2f2",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: "#fee2e2",
  },
  securityIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
    color: "#991b1b",
    lineHeight: 18,
    fontWeight: "500",
  },
});
