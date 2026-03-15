import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PieChart } from "react-native-chart-kit";
import { Card } from "../../components/Card";
import { TransactionItem } from "../../components/TransactionItem";
import { useAuthStore } from "../../stores/authStore";
import { useTransactionStore } from "../../stores/transactionStore";
import { COLORS, SPACING, FONT_SIZES, formatCurrency } from "../../utils/constants";

const screenWidth = Dimensions.get("window").width;

export default function DashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { transactions, summary, fetchTransactions, fetchSummary } =
    useTransactionStore();

  useEffect(() => {
    fetchTransactions({ limit: 5 });
    fetchSummary();
  }, []);

  const chartData = (summary?.byCategory || []).slice(0, 6).map((cat) => ({
    name: cat.name,
    amount: cat.total,
    color: cat.color,
    legendFontColor: COLORS.textSecondary,
    legendFontSize: 12,
  }));

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {user?.name || "there"}
          </Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </Text>
        </View>
        <TouchableOpacity onPress={() => router.push("/insights")}>
          <Ionicons name="sparkles" size={28} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Total Spending Card */}
      <Card style={styles.spendingCard}>
        <Text style={styles.spendingLabel}>Total Spending</Text>
        <Text style={styles.spendingAmount}>
          {formatCurrency(summary?.totalSpent || 0)}
        </Text>
        <Text style={styles.transactionCount}>
          {summary?.transactionCount || 0} transactions this month
        </Text>
      </Card>

      {/* Spending Chart */}
      {chartData.length > 0 && (
        <Card style={styles.chartCard}>
          <Text style={styles.sectionTitle}>Spending Breakdown</Text>
          <PieChart
            data={chartData}
            width={screenWidth - 64}
            height={180}
            chartConfig={{
              color: () => COLORS.text,
              labelColor: () => COLORS.textSecondary,
            }}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="0"
            absolute
          />
        </Card>
      )}

      {/* Quick Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/add-transaction")}
      >
        <Ionicons name="add" size={24} color="#fff" />
        <Text style={styles.addButtonText}>Add Transaction</Text>
      </TouchableOpacity>

      {/* Recent Transactions */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/transactions")}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        <Card>
          {transactions.length === 0 ? (
            <Text style={styles.emptyText}>
              No transactions yet. Add your first one!
            </Text>
          ) : (
            transactions.slice(0, 5).map((t) => (
              <TransactionItem
                key={t.id}
                transaction={t}
                onPress={() => router.push(`/transaction/${t.id}`)}
              />
            ))
          )}
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  greeting: {
    fontSize: FONT_SIZES.xl,
    fontWeight: "bold",
    color: COLORS.text,
  },
  date: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  spendingCard: {
    alignItems: "center",
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.md,
  },
  spendingLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  spendingAmount: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: "bold",
    color: COLORS.text,
    marginVertical: SPACING.xs,
  },
  transactionCount: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
  },
  chartCard: {
    marginBottom: SPACING.md,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.md,
  },
  addButtonText: {
    color: "#fff",
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    marginLeft: SPACING.sm,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  seeAll: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: "500",
  },
  emptyText: {
    color: COLORS.textMuted,
    textAlign: "center",
    paddingVertical: SPACING.lg,
  },
});
