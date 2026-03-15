import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BudgetCard } from "../../components/BudgetCard";
import { Card } from "../../components/Card";
import { useBudgetStore } from "../../stores/budgetStore";
import { COLORS, SPACING, FONT_SIZES, formatCurrency } from "../../utils/constants";

export default function BudgetsScreen() {
  const { budgets, isLoading, fetchBudgets, deleteBudget } = useBudgetStore();

  useEffect(() => {
    fetchBudgets();
  }, []);

  const totalBudget = budgets.reduce((sum, b) => sum + parseFloat(b.limitAmount), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const overallPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const handleDelete = (id: string, name: string | null) => {
    Alert.alert(
      "Delete Budget",
      `Remove the budget for ${name || "this category"}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteBudget(id),
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={undefined}
    >
      {/* Overall Summary */}
      <Card style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Monthly Budget</Text>
        <Text style={styles.summaryAmount}>
          {formatCurrency(totalSpent)} / {formatCurrency(totalBudget)}
        </Text>
        <View style={styles.overallBar}>
          <View
            style={[
              styles.overallBarFill,
              {
                width: `${Math.min(overallPercent, 100)}%`,
                backgroundColor: overallPercent > 100 ? COLORS.danger : COLORS.primary,
              },
            ]}
          />
        </View>
        <Text style={styles.summaryPercent}>
          {Math.round(overallPercent)}% of total budget used
        </Text>
      </Card>

      {/* Budget List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Category Budgets</Text>

        {budgets.length === 0 ? (
          <Card>
            <View style={styles.empty}>
              <Ionicons name="pie-chart-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No budgets set yet</Text>
              <Text style={styles.emptyHint}>
                Set spending limits for each category to stay on track
              </Text>
            </View>
          </Card>
        ) : (
          budgets.map((budget) => (
            <TouchableOpacity
              key={budget.id}
              onLongPress={() => handleDelete(budget.id, budget.categoryName)}
            >
              <BudgetCard budget={budget} />
            </TouchableOpacity>
          ))
        )}
      </View>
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
  summaryCard: {
    alignItems: "center",
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.md,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  summaryAmount: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xl,
    fontWeight: "bold",
    marginVertical: SPACING.sm,
  },
  overallBar: {
    width: "80%",
    height: 8,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 4,
    overflow: "hidden",
  },
  overallBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  summaryPercent: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    marginTop: SPACING.sm,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  empty: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.md,
    marginTop: SPACING.md,
  },
  emptyHint: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    marginTop: SPACING.xs,
    textAlign: "center",
  },
});
