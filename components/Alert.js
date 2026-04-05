/**
 * Alert/Status Message Component
 * For displaying success, error, warning, and info messages
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

const Alert = ({
  type = "info",
  title,
  message,
  onDismiss = null,
  actionButton = null,
}) => {
  const types = {
    success: {
      backgroundColor: "#d1fae5",
      borderColor: "#10b981",
      color: "#065f46",
    },
    error: {
      backgroundColor: "#fee2e2",
      borderColor: "#ef4444",
      color: "#7f1d1d",
    },
    warning: {
      backgroundColor: "#fef3c7",
      borderColor: "#f59e0b",
      color: "#78350f",
    },
    info: {
      backgroundColor: "#dbeafe",
      borderColor: "#3b82f6",
      color: "#1e3a8a",
    },
  };

  const style = types[type] || types.info;

  return (
    <View
      style={[
        styles.alert,
        {
          backgroundColor: style.backgroundColor,
          borderColor: style.borderColor,
        },
      ]}
    >
      <View style={styles.content}>
        {title && (
          <Text style={[styles.title, { color: style.color }]}>{title}</Text>
        )}
        {message && (
          <Text style={[styles.message, { color: style.color }]}>
            {message}
          </Text>
        )}
      </View>

      {(onDismiss || actionButton) && (
        <View style={styles.actions}>
          {actionButton && (
            <TouchableOpacity onPress={actionButton.onPress}>
              <Text style={[styles.actionText, { color: style.color }]}>
                {actionButton.label}
              </Text>
            </TouchableOpacity>
          )}
          {onDismiss && (
            <TouchableOpacity onPress={onDismiss}>
              <Text style={[styles.dismissText, { color: style.color }]}>
                ✕
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  alert: {
    borderRadius: 8,
    borderLeftWidth: 4,
    padding: 12,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
  },
  actions: {
    flexDirection: "row",
    marginLeft: 12,
    alignItems: "center",
  },
  actionText: {
    fontSize: 14,
    fontWeight: "600",
    marginRight: 12,
  },
  dismissText: {
    fontSize: 18,
    fontWeight: "600",
  },
});

export default Alert;
