import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { useTransactionStore } from "../stores/transactionStore";
import { COLORS, SPACING, FONT_SIZES } from "../utils/constants";

const CATEGORIES = [
  { name: "Food & Dining", icon: "restaurant", color: "#FF6B6B" },
  { name: "Transportation", icon: "car", color: "#4ECDC4" },
  { name: "Shopping", icon: "cart", color: "#45B7D1" },
  { name: "Entertainment", icon: "film", color: "#96CEB4" },
  { name: "Bills & Utilities", icon: "flash", color: "#FFEAA7" },
  { name: "Health", icon: "medkit", color: "#DDA0DD" },
  { name: "Education", icon: "school", color: "#98D8C8" },
  { name: "Travel", icon: "airplane", color: "#F7DC6F" },
  { name: "Groceries", icon: "basket", color: "#82E0AA" },
  { name: "Housing", icon: "home", color: "#AED6F1" },
  { name: "Personal", icon: "person", color: "#D7BDE2" },
  { name: "Other", icon: "ellipsis-horizontal", color: "#BDC3C7" },
];

export default function AddTransactionScreen() {
  const router = useRouter();
  const addTransaction = useTransactionStore((s) => s.addTransaction);

  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [note, setNote] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const handleSave = async () => {
    if (!amount || isNaN(parseFloat(amount))) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    setIsLoading(true);
    try {
      await addTransaction({
        amount,
        merchant: merchant || undefined,
        note: note || undefined,
        date: today,
        // categoryId would be set from actual category IDs from the API
      });
      router.back();
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to save transaction");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Amount Input */}
      <View style={styles.amountSection}>
        <Text style={styles.currencySign}>$</Text>
        <Input
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          containerStyle={styles.amountInput}
        />
      </View>

      <Input
        label="Merchant / Description"
        placeholder="e.g., Starbucks, Uber, Amazon"
        value={merchant}
        onChangeText={setMerchant}
      />

      <Input
        label="Note (optional)"
        placeholder="Add a note..."
        value={note}
        onChangeText={setNote}
        multiline
      />

      {/* Category Picker */}
      <Text style={styles.label}>Category</Text>
      <View style={styles.categoryGrid}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.name}
            style={[
              styles.categoryChip,
              selectedCategory === cat.name && {
                borderColor: cat.color,
                backgroundColor: cat.color + "20",
              },
            ]}
            onPress={() => setSelectedCategory(cat.name)}
          >
            <Ionicons
              name={cat.icon as any}
              size={18}
              color={selectedCategory === cat.name ? cat.color : COLORS.textMuted}
            />
            <Text
              style={[
                styles.categoryText,
                selectedCategory === cat.name && { color: cat.color },
              ]}
            >
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Button
        title="Save Transaction"
        onPress={handleSave}
        isLoading={isLoading}
        style={styles.saveButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  amountSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  currencySign: {
    fontSize: FONT_SIZES.xxl,
    color: COLORS.textMuted,
    marginRight: SPACING.sm,
  },
  amountInput: {
    flex: 1,
    marginBottom: 0,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.sm,
    fontWeight: "500",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceLight,
  },
  categoryText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    marginLeft: SPACING.xs,
  },
  saveButton: {
    marginBottom: SPACING.xxl,
  },
});
