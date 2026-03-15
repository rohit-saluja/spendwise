import React from "react";
import { View, Text, ScrollView, StyleSheet, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../../components/Card";
import { Button } from "../../components/Button";
import { useTransactionStore } from "../../stores/transactionStore";
import { COLORS, SPACING, FONT_SIZES, formatCurrency, formatDate } from "../../utils/constants";

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { transactions, deleteTransaction } = useTransactionStore();

  const transaction = transactions.find((t) => t.id === id);

  if (!transaction) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFound}>Transaction not found</Text>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      "Delete Transaction",
      "Are you sure you want to delete this transaction?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteTransaction(transaction.id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: (transaction.categoryColor || COLORS.primary) + "20" },
          ]}
        >
          <Ionicons
            name={(transaction.categoryIcon as any) || "cash-outline"}
            size={32}
            color={transaction.categoryColor || COLORS.primary}
          />
        </View>
        <Text style={styles.amount}>-{formatCurrency(transaction.amount)}</Text>
        <Text style={styles.merchant}>
          {transaction.merchant || "Transaction"}
        </Text>
      </View>

      <Card>
        <DetailRow label="Category" value={transaction.categoryName || "Uncategorized"} />
        <DetailRow label="Date" value={formatDate(transaction.date)} />
        {transaction.note && <DetailRow label="Note" value={transaction.note} />}
        <DetailRow
          label="Recurring"
          value={transaction.isRecurring ? "Yes" : "No"}
        />
      </Card>

      <Button
        title="Delete Transaction"
        onPress={handleDelete}
        variant="danger"
        style={styles.deleteButton}
      />
    </ScrollView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },
  notFound: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.md,
  },
  header: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  amount: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: "bold",
    color: COLORS.danger,
  },
  merchant: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.md,
  },
  detailValue: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: "500",
  },
  deleteButton: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xxl,
  },
});
