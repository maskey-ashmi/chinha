/**
 * Reusable Button Component
 * Enterprise styled button component
 */

import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from "react-native";

const Button = ({
  onPress,
  title,
  variant = "primary",
  size = "medium",
  loading = false,
  disabled = false,
  icon = null,
  style,
  textStyle,
}) => {
  const variants = {
    primary: {
      backgroundColor: "#1e3a8a",
      color: "#ffffff",
    },
    secondary: {
      backgroundColor: "#e5e7eb",
      color: "#1e3a8a",
    },
    danger: {
      backgroundColor: "#dc2626",
      color: "#ffffff",
    },
    success: {
      backgroundColor: "#059669",
      color: "#ffffff",
    },
  };

  const sizes = {
    small: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      fontSize: 14,
    },
    medium: {
      paddingVertical: 12,
      paddingHorizontal: 20,
      fontSize: 16,
    },
    large: {
      paddingVertical: 16,
      paddingHorizontal: 24,
      fontSize: 18,
    },
  };

  const variantStyle = variants[variant] || variants.primary;
  const sizeStyle = sizes[size] || sizes.medium;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: disabled ? "#d1d5db" : variantStyle.backgroundColor,
          opacity: disabled ? 0.5 : 1,
          ...sizeStyle,
        },
        style,
      ]}
    >
      <View style={styles.buttonContent}>
        {loading && <ActivityIndicator color={variantStyle.color} />}
        {icon && !loading && icon}
        <Text
          style={[
            styles.text,
            {
              color: variantStyle.color,
              fontSize: sizeStyle.fontSize,
              marginLeft: icon || loading ? 8 : 0,
            },
            textStyle,
          ]}
        >
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 48,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontWeight: "600",
    textAlign: "center",
  },
});

export default Button;
