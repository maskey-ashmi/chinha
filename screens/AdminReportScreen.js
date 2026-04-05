/**
 * Admin Report Screen - ENHANCED
 * Screen 4: Display verification logs with analytics and export
 */

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Share,
  ActivityIndicator,
  Pressable,
  TextInput,
} from "react-native";
import Button from "../components/Button";
import Alert from "../components/Alert";
import Header from "../components/Header";
import Card from "../components/Card";
import FirebaseService from "../services/FirebaseService";
import { formatTimestamp, formatCoordinates } from "../utils/helpers";

function LogEntryCard({ item }) {
  const lat = item?.coords?.latitude;
  const lng = item?.coords?.longitude;
  const locationLabel =
    typeof lat === "number" && typeof lng === "number"
      ? formatCoordinates(lat, lng)
      : "No location";
  const isVerified = item?.status === "Verified_Consent";
  const timeAgo = getTimeAgo(item?.timestamp);

  return (
    <Card>
      <View style={styles.logItemContainer}>
        <View style={styles.logItemLeft}>
          <Text style={[styles.logItemIcon, { fontSize: 32 }]}>
            {isVerified ? "✓" : "✕"}
          </Text>
        </View>
        <View style={styles.logItemContent}>
          <Text style={styles.logItemName}>{item?.name || "Unknown"}</Text>
          <Text style={styles.logItemRole}>{item?.role || "—"}</Text>
          <Text style={styles.logItemLocation}>📍 {locationLabel}</Text>
          <Text style={styles.logItemTime}>{timeAgo}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: isVerified ? "#d1fae5" : "#fee2e2" },
          ]}
        >
          <Text
            style={{
              fontSize: 20,
              color: isVerified ? "#059669" : "#dc2626",
            }}
          >
            {isVerified ? "✓" : "✕"}
          </Text>
        </View>
      </View>
    </Card>
  );
}

function getTimeAgo(timestamp) {
  if (!timestamp) return "Unknown time";
  const date =
    timestamp instanceof Date ? timestamp : new Date(timestamp);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export default function AdminReportScreen({ navigation }) {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // all, verified, failed
  const [sortBy, setSortBy] = useState("recent"); // recent, oldest, name
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    loadLogs();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [logs, searchText, filterStatus, sortBy]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const allLogs = await FirebaseService.getAllLogs();
      setLogs(allLogs || []);
    } catch (error) {
      console.error("Load logs error:", error);
      setAlert({
        type: "error",
        title: "Error",
        message: "Failed to load verification logs",
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let results = [...logs];

    // Search filter
    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      results = results.filter(
        (log) =>
          log.name?.toLowerCase().includes(search) ||
          log.role?.toLowerCase().includes(search)
      );
    }

    // Status filter
    if (filterStatus === "verified") {
      results = results.filter((log) => log.status === "Verified_Consent");
    } else if (filterStatus === "failed") {
      results = results.filter((log) => log.status !== "Verified_Consent");
    }

    // Sorting
    if (sortBy === "recent") {
      results.sort(
        (a, b) =>
          new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
      );
    } else if (sortBy === "oldest") {
      results.sort(
        (a, b) =>
          new Date(a.timestamp || 0) - new Date(b.timestamp || 0)
      );
    } else if (sortBy === "name") {
      results.sort((a, b) =>
        (a.name || "").localeCompare(b.name || "")
      );
    }

    setFilteredLogs(results);
  };

  const handleExportJSON = async () => {
    try {
      const export_data = {
        title: "Chinha-Verify Audit Report",
        exportDate: new Date().toISOString(),
        totalRecords: logs.length,
        verifiedCount: logs.filter(
          (l) => l.status === "Verified_Consent"
        ).length,
        records: filteredLogs,
      };

      const jsonString = JSON.stringify(export_data, null, 2);

      await Share.share({
        message: jsonString,
        title: "Chinha-Verify Report",
      });
    } catch (error) {
      console.error("Export error:", error);
      setAlert({
        type: "error",
        title: "Export Failed",
        message: "Could not export report",
      });
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header title="📊 Reports" subtitle="Verification Analytics" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
          <Text style={styles.loadingText}>Loading logs...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const verifiedCount = logs.filter(
    (l) => l.status === "Verified_Consent"
  ).length;
  const verificationRate =
    logs.length > 0
      ? Math.round((verifiedCount / logs.length) * 100)
      : 0;

  return (
    <SafeAreaView style={styles.container}>
      <Header title="📊 Reports" subtitle="Verification Analytics" />

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {alert && (
            <Alert
              type={alert.type}
              title={alert.title}
              message={alert.message}
              onDismiss={() => setAlert(null)}
            />
          )}

          {/* Stats Overview */}
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { borderLeftColor: "#1e3a8a" }]}>
              <Text style={styles.statValue}>{logs.length}</Text>
              <Text style={styles.statLabel}>Total Records</Text>
            </View>
            <View style={[styles.statCard, { borderLeftColor: "#059669" }]}>
              <Text style={styles.statValue}>{verifiedCount}</Text>
              <Text style={styles.statLabel}>Verified</Text>
            </View>
            <View style={[styles.statCard, { borderLeftColor: "#f59e0b" }]}>
              <Text style={styles.statValue}>{verificationRate}%</Text>
              <Text style={styles.statLabel}>Success Rate</Text>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or role..."
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor="#9ca3af"
            />
            {searchText.length > 0 && (
              <Pressable onPress={() => setSearchText("")}>
                <Text style={styles.clearButton}>✕</Text>
              </Pressable>
            )}
          </View>

          {/* Filters */}
          <View style={styles.filterRow}>
            <Pressable
              style={[
                styles.filterButton,
                filterStatus === "all" && styles.filterButtonActive,
              ]}
              onPress={() => setFilterStatus("all")}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  filterStatus === "all" &&
                    styles.filterButtonTextActive,
                ]}
              >
                All
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.filterButton,
                filterStatus === "verified" &&
                  styles.filterButtonActive,
              ]}
              onPress={() => setFilterStatus("verified")}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  filterStatus === "verified" &&
                    styles.filterButtonTextActive,
                ]}
              >
                ✓ Verified
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.filterButton,
                filterStatus === "failed" &&
                  styles.filterButtonActive,
              ]}
              onPress={() => setFilterStatus("failed")}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  filterStatus === "failed" &&
                    styles.filterButtonTextActive,
                ]}
              >
                ✕ Failed
              </Text>
            </Pressable>
          </View>

          {/* Sort Options */}
          <View style={styles.sortRow}>
            <Text style={styles.sortLabel}>Sort:</Text>
            {["recent", "oldest", "name"].map((option) => (
              <Pressable
                key={option}
                style={[
                  styles.sortButton,
                  sortBy === option && styles.sortButtonActive,
                ]}
                onPress={() => setSortBy(option)}
              >
                <Text
                  style={[
                    styles.sortButtonText,
                    sortBy === option &&
                      styles.sortButtonTextActive,
                  ]}
                >
                  {option === "recent"
                    ? "Recent"
                    : option === "oldest"
                    ? "Oldest"
                    : "Name"}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Export Button */}
          <Button
            title="📥 Export as JSON"
            onPress={handleExportJSON}
            variant="primary"
            size="medium"
            style={styles.exportButton}
          />

          {/* Logs List */}
          {filteredLogs.length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>
                {searchText || filterStatus !== "all"
                  ? "No matching records found"
                  : "No verification logs yet"}
              </Text>
            </Card>
          ) : (
            <View style={styles.logsContainer}>
              <Text style={styles.logsHeader}>
                Showing {filteredLogs.length} of {logs.length} records
              </Text>
              {filteredLogs.map((log, index) => (
                <LogEntryCard key={log.id || index} item={log} />
              ))}
            </View>
          )}

          {/* Footer */}
          <Card>
            <Text style={styles.footerTitle}>💡 Tips</Text>
            <Text style={styles.footerText}>
              • Use search to find specific staff members
            </Text>
            <Text style={styles.footerText}>
              • Filter by status to track successes vs issues
            </Text>
            <Text style={styles.footerText}>
              • Export reports for audits and archives
            </Text>
          </Card>

          <Button
            title="← Back to Home"
            onPress={() => navigation.navigate("auth")}
            variant="secondary"
            style={styles.backButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  scrollView: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6b7280",
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e3a8a",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#6b7280",
    fontWeight: "500",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  searchIcon: { fontSize: 18, marginRight: 8 },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: "#1f2937",
  },
  clearButton: {
    fontSize: 16,
    color: "#9ca3af",
    fontWeight: "bold",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  filterButton: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  filterButtonActive: {
    backgroundColor: "#1e3a8a",
    borderColor: "#1e3a8a",
  },
  filterButtonText: {
    fontSize: 12,
    color: "#6b7280",
    fontWeight: "600",
  },
  filterButtonTextActive: {
    color: "white",
  },
  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  sortLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6b7280",
  },
  sortButton: {
    backgroundColor: "white",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  sortButtonActive: {
    backgroundColor: "#1e3a8a",
    borderColor: "#1e3a8a",
  },
  sortButtonText: {
    fontSize: 11,
    color: "#6b7280",
    fontWeight: "500",
  },
  sortButtonTextActive: {
    color: "white",
  },
  exportButton: {
    marginBottom: 20,
  },
  logsContainer: {
    marginBottom: 20,
  },
  logsHeader: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
    marginBottom: 12,
  },
  logItemContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  logItemLeft: {
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  logItemContent: {
    flex: 1,
  },
  logItemName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 2,
  },
  logItemRole: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
  },
  logItemLocation: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 2,
  },
  logItemTime: {
    fontSize: 11,
    color: "#9ca3af",
  },
  statusBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    fontSize: 14,
    color: "#9ca3af",
    paddingVertical: 32,
  },
  footerTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e3a8a",
    marginBottom: 8,
  },
  footerText: {
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 18,
    marginBottom: 6,
  },
  backButton: {
    marginTop: 16,
  },
});
