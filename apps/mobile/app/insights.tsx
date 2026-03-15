import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { api } from "../services/api";
import { COLORS, SPACING, FONT_SIZES } from "../utils/constants";
import type { Insight } from "../types";

interface ParsedInsight {
  type: "warning" | "tip" | "achievement";
  title: string;
  description: string;
}

export default function InsightsScreen() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [parsedInsights, setParsedInsights] = useState<ParsedInsight[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = async () => {
    try {
      const { insights } = await api.getInsights();
      setInsights(insights);
      if (insights.length > 0) {
        tryParseInsight(insights[0].content);
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  const tryParseInsight = (content: string) => {
    try {
      const parsed = JSON.parse(content);
      if (parsed.insights) {
        setParsedInsights(parsed.insights);
      }
    } catch {
      // Not JSON formatted, keep as plain text
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const { raw } = await api.generateInsights();
      tryParseInsight(raw);
      await loadInsights();
    } catch (e: any) {
      // Show error inline
    } finally {
      setIsGenerating(false);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "warning":
        return { name: "warning" as const, color: COLORS.warning };
      case "achievement":
        return { name: "trophy" as const, color: COLORS.success };
      default:
        return { name: "bulb" as const, color: COLORS.primary };
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Ionicons name="sparkles" size={40} color={COLORS.primary} />
        <Text style={styles.title}>AI Spending Insights</Text>
        <Text style={styles.subtitle}>
          Get personalized analysis of your spending habits
        </Text>
      </View>

      <Button
        title={isGenerating ? "Analyzing..." : "Generate New Insights"}
        onPress={handleGenerate}
        isLoading={isGenerating}
        style={styles.generateButton}
      />

      {parsedInsights.length > 0 ? (
        parsedInsights.map((insight, index) => {
          const icon = getInsightIcon(insight.type);
          return (
            <Card key={index} style={styles.insightCard}>
              <View style={styles.insightHeader}>
                <Ionicons name={icon.name} size={22} color={icon.color} />
                <Text style={styles.insightTitle}>{insight.title}</Text>
              </View>
              <Text style={styles.insightDescription}>
                {insight.description}
              </Text>
            </Card>
          );
        })
      ) : insights.length > 0 ? (
        <Card style={styles.insightCard}>
          <Text style={styles.insightDescription}>
            {insights[0].content}
          </Text>
        </Card>
      ) : (
        <Card style={styles.emptyCard}>
          <Ionicons name="analytics-outline" size={48} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>
            No insights generated yet. Add some transactions first, then generate insights
            to see AI-powered analysis of your spending.
          </Text>
        </Card>
      )}
    </ScrollView>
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
  header: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: "bold",
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: "center",
  },
  generateButton: {
    marginBottom: SPACING.lg,
  },
  insightCard: {
    marginBottom: SPACING.sm,
  },
  insightHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  insightTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.text,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  insightDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    textAlign: "center",
    marginTop: SPACING.md,
    lineHeight: 20,
  },
});
