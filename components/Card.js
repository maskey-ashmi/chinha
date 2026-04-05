/**
 * Card Component
 * Reusable card container for displaying information
 */

import React from "react";
import { View, StyleSheet } from "react-native";

const Card = ({ children, style, noPadding = false }) => {
  return (
    <View
      style={[
        styles.card,
        !noPadding && styles.padding,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 16,
  },
  padding: {
    padding: 16,
  },
});

export default Card;
