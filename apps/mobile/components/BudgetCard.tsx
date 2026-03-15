import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "./Card";
import { COLORS, SPACING, FONT_SIZES, formatCurrency } from "../utils/constants";
import type { Budget } from "../types";

interface BudgetCardProps {
  budget: Budget;
}

export function BudgetCard({ budget }: BudgetCardProps) {
  const isOverBudget = budget.percentUsed > 100;
  const isNearLimit = budget.percentUsed > 80 && !isOverBudget;

  const barColor = isOverBudget
    ? COLORS.danger
    : isNearLimit
    ? COLORS.warning
    : COLORS.success;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.categoryInfo}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: (budget.categoryColor || COLORS.primary) + "20" },
            ]}
          >
            <Ionicons
              name={(budget.categoryIcon as any) || "wallet-outline"}
              size={18}
              color={budget.categoryColor || COLORS.primary}
            />
          </View>
          <Text style={styles.categoryName}>
            {budget.categoryName || "Uncategorized"}
          </Text>
        </View>
        <Text style={[styles.percentage, { color: barColor }]}>
          {Math.round(budget.percentUsed)}%
        </Text>
      </View>

      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.min(budget.percentUsed, 100)}%`,
              backgroundColor: barColor,
            },
          ]}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.spent}>
          {formatCurrency(budget.spent)} spent
        </Text>
        <Text style={styles.limit}>
          of {formatCurrency(budget.limitAmount)}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.sm,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  categoryInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.sm,
  },
  categoryName: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: "500",
  },
  percentage: {
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SPACING.xs,
  },
  spent: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
  },
  limit: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
  },
});
