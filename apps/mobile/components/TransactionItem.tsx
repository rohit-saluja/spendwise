import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SPACING, FONT_SIZES, formatCurrency, formatDate } from "../utils/constants";
import type { Transaction } from "../types";

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
}

export function TransactionItem({ transaction, onPress }: TransactionItemProps) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: (transaction.categoryColor || "#6C5CE7") + "20" },
        ]}
      >
        <Ionicons
          name={(transaction.categoryIcon as any) || "cash-outline"}
          size={20}
          color={transaction.categoryColor || COLORS.primary}
        />
      </View>

      <View style={styles.details}>
        <Text style={styles.merchant} numberOfLines={1}>
          {transaction.merchant || transaction.categoryName || "Transaction"}
        </Text>
        <Text style={styles.category}>
          {transaction.categoryName || "Uncategorized"} · {formatDate(transaction.date)}
        </Text>
      </View>

      <Text style={styles.amount}>
        -{formatCurrency(transaction.amount)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  details: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  merchant: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: "500",
  },
  category: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    marginTop: 2,
  },
  amount: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
});
