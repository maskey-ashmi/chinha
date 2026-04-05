/**
 * Biometric Authentication Service
 * Handles fingerprint and face recognition using expo-local-authentication
 */

import * as LocalAuthentication from "expo-local-authentication";

export const BiometricService = {
  /**
   * Check if device supports biometry
   */
  async isBiometricAvailable() {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      return compatible && enrolled;
    } catch (error) {
      console.warn("Biometric check error:", error);
      return false;
    }
  },

  /**
   * Get list of supported biometric types
   */
  async getSupportedTypes() {
    try {
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      return types;
    } catch (error) {
      console.warn("Error getting supported auth types:", error);
      return [];
    }
  },

  /**
   * Authenticate user via biometric
   * @returns {boolean} true if authenticated, false otherwise
   */
  async authenticate() {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (!compatible) {
        throw new Error("Device does not support biometric authentication");
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) {
        throw new Error("No biometric data enrolled on this device");
      }

      const result = await LocalAuthentication.authenticateAsync({
        disableDeviceFallback: false,
        reason: "Verify your identity to access Chinha-Verify",
        fallbackLabel: "Use passcode",
        disableDeviceFallback: false,
      });

      return result.success;
    } catch (error) {
      console.error("Biometric authentication error:", error);
      return false;
    }
  },
};

export default BiometricService;
