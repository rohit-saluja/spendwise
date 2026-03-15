import React from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../../components/Card";
import { Button } from "../../components/Button";
import { useAuthStore } from "../../stores/authStore";
import { COLORS, SPACING, FONT_SIZES } from "../../utils/constants";

function SettingsRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={!onPress}>
      <View style={styles.rowLeft}>
        <Ionicons name={icon as any} size={20} color={COLORS.primary} />
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <View style={styles.rowRight}>
        {value && <Text style={styles.rowValue}>{value}</Text>}
        {onPress && (
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: logout },
    ]);
  };

  const handleExport = () => {
    Alert.alert("Export Data", "CSV export will be available soon.");
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Section */}
      <Card style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{user?.name || "User"}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.tierBadge}>
          <Text style={styles.tierText}>
            {user?.subscriptionTier === "premium" ? "Premium" : "Free Plan"}
          </Text>
        </View>
      </Card>

      {/* Settings */}
      <Text style={styles.sectionTitle}>Preferences</Text>
      <Card>
        <SettingsRow icon="cash-outline" label="Currency" value={user?.currency || "USD"} />
        <SettingsRow icon="notifications-outline" label="Notifications" onPress={() => {}} />
        <SettingsRow icon="color-palette-outline" label="Theme" value="Dark" />
      </Card>

      <Text style={styles.sectionTitle}>Data</Text>
      <Card>
        <SettingsRow icon="download-outline" label="Export CSV" onPress={handleExport} />
        <SettingsRow icon="cloud-upload-outline" label="Backup" onPress={() => {}} />
      </Card>

      <Text style={styles.sectionTitle}>Subscription</Text>
      <Card>
        <SettingsRow
          icon="diamond-outline"
          label="Upgrade to Premium"
          value="$4.99/mo"
          onPress={() => {}}
        />
        <SettingsRow icon="receipt-outline" label="Manage Subscription" onPress={() => {}} />
      </Card>

      <Button
        title="Sign Out"
        onPress={handleLogout}
        variant="outline"
        style={styles.logoutButton}
      />

      <Text style={styles.version}>SpendWise v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  profileCard: {
    alignItems: "center",
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.sm,
  },
  avatarText: {
    color: "#fff",
    fontSize: FONT_SIZES.xl,
    fontWeight: "bold",
  },
  name: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "600",
  },
  email: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    marginTop: 2,
  },
  tierBadge: {
    backgroundColor: COLORS.primary + "20",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    marginTop: SPACING.sm,
  },
  tierText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.xs,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
    color: COLORS.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: SPACING.sm + 2,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowLabel: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    marginLeft: SPACING.sm,
  },
  rowRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowValue: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    marginRight: SPACING.xs,
  },
  logoutButton: {
    marginTop: SPACING.xl,
  },
  version: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    textAlign: "center",
    marginTop: SPACING.md,
    marginBottom: SPACING.xxl,
  },
});
