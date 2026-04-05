/**
 * Chinha-Verify - Main App Component
 * BIM Tool for Institutional Staff Management
 * React Navigation (native stack)
 */

import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import AuthScreen from "./screens/AuthScreen";
import DashboardScreen from "./screens/DashboardScreen";
import ConfirmationScreen from "./screens/ConfirmationScreen";
import AdminLoginScreen from "./screens/AdminLoginScreen";
import AdminReportScreen from "./screens/AdminReportScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
        >
          {/* Auth Screen */}
          <Stack.Screen
            name="auth"
            component={AuthScreen}
            options={{
              title: "Authentication",
            }}
          />

          {/* Admin Login Screen */}
          <Stack.Screen
            name="adminLogin"
            component={AdminLoginScreen}
            options={{
              title: "Admin Login",
            }}
          />

          {/* Dashboard Screen */}
          <Stack.Screen
            name="dashboard"
            component={DashboardScreen}
            options={{
              title: "Dashboard",
            }}
          />

          {/* Confirmation Screen */}
          <Stack.Screen
            name="confirmation"
            component={ConfirmationScreen}
            options={{
              title: "Verification Complete",
            }}
          />

          {/* Admin Report Screen */}
          <Stack.Screen
            name="reports"
            component={AdminReportScreen}
            options={{
              title: "Admin Reports",
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

/*
 * APP FLOW:
 * 1. User opens app -> Auth Screen (biometric verification)
 * 2. Device ID checked against Firebase staff collection
 * 3. If verified -> Dashboard Screen (show task + Nepali translation)
 * 4. User presses "Sweekar" -> logs location + verification
 * 5. Redirect to Confirmation Screen
 * 6. Admin can access Reports via navigation
 */
