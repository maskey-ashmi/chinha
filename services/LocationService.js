/**
 * Location Service
 * Handles GPS location acquisition using expo-location
 */

import * as Location from "expo-location";

export const LocationService = {
  /**
   * Request location permissions
   */
  async requestPermissions() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === "granted";
    } catch (error) {
      console.error("Location permission error:", error);
      return false;
    }
  },

  /**
   * Get current device location
   * @returns {object} {latitude, longitude, accuracy} or null if failed
   */
  async getCurrentLocation() {
    try {
      // Request permissions if not already granted
      const permissionGranted = await this.requestPermissions();
      if (!permissionGranted) {
        throw new Error("Location permission not granted");
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 1000,
        distanceInterval: 0,
      });

      const { latitude, longitude, accuracy } = location.coords;
      return {
        latitude,
        longitude,
        accuracy,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error("Get location error:", error);
      return null;
    }
  },

  /**
   * Get address from coordinates (reverse geocoding)
   */
  async getAddressFromCoordinates(latitude, longitude) {
    try {
      const results = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (results.length > 0) {
        const address = results[0];
        return `${address.name || ""}, ${address.city || ""}, ${address.country || ""}`;
      }
      return "Location not identified";
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      return "Location not available";
    }
  },
};

export default LocationService;
