/**
 * Speech Service
 * Handles text-to-speech using expo-speech
 * Supports Nepali language for accessibility
 */

import * as Speech from "expo-speech";

export const SpeechService = {
  /**
   * Check if speech is available on device
   */
  async isAvailable() {
    try {
      const isAvailable = await Speech.isSpeakingAsync();
      return true;
    } catch (error) {
      console.warn("Speech not available:", error);
      return false;
    }
  },

  /**
   * Speak text in Nepali or English
   * @param {string} text - Text to speak
   * @param {string} language - Language code (ne-NP for Nepali, en-US for English)
   * @param {object} options - Additional speech options
   */
  async speak(text, language = "ne-NP", options = {}) {
    try {
      // Stop any ongoing speech
      await Speech.stop();

      const defaultOptions = {
        language: language,
        pitch: 1.0,
        rate: 0.8, // Slightly slower for clarity
        androidManufacturer: "com.google",
      };

      const finalOptions = { ...defaultOptions, ...options };

      await Speech.speak(text, finalOptions);
    } catch (error) {
      console.error("Speech error:", error);
    }
  },

  /**
   * Speak in Nepali with optimized settings
   * @param {string} text - Nepali text to speak
   */
  async speakNepali(text) {
    if (!text || typeof text !== "string") {
      return;
    }
    const trimmed = text.trim();
    if (!trimmed) return;

    try {
      // Stop any ongoing speech first
      await Speech.stop();

      // Speak in Nepali
      // Note: Speech.speak() is void, doesn't return a Promise
      Speech.speak(trimmed, {
        language: "ne",  // Simplified language code
        pitch: 1.0,
        rate: 0.75,
        androidManufacturer: "com.google",
      });
      
      // Don't wait for speech to complete
      // Just initiate and return
    } catch (error) {
      console.error("Speech error:", error);
      // Don't throw - just log and continue
    }
  },

  /**
   * Speak in English
   * @param {string} text - English text to speak
   */
  async speakEnglish(text) {
    await this.speak(text, "en-US", {
      pitch: 1.0,
      rate: 0.85,
    });
  },

  /**
   * Stop ongoing speech
   */
  async stop() {
    try {
      await Speech.stop();
    } catch (error) {
      console.error("Stop speech error:", error);
    }
  },

  /**
   * Get list of available voices
   */
  async getAvailableVoices() {
    try {
      const voices = await Speech.getAvailableVoicesAsync();
      return voices;
    } catch (error) {
      console.warn("Get voices error:", error);
      return [];
    }
  },
};

export default SpeechService;
