import { Hono } from "hono";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import { createDb, schema } from "../db";
import { Env, authMiddleware } from "../middleware/auth";
import { AIService } from "../services/ai";

const insights = new Hono<Env>();
insights.use("*", authMiddleware);

// Generate spending insights for current month
insights.post("/generate", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Current month transactions
  const startDate = `${currentYear}-${String(currentMonth).padStart(2, "0")}-01`;
  const endDate =
    currentMonth === 12
      ? `${currentYear + 1}-01-01`
      : `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-01`;

  const currentTransactions = await db
    .select({
      amount: schema.transactions.amount,
      categoryName: schema.categories.name,
    })
    .from(schema.transactions)
    .leftJoin(schema.categories, eq(schema.transactions.categoryId, schema.categories.id))
    .where(
      and(
        eq(schema.transactions.userId, userId),
        gte(schema.transactions.date, startDate),
        lte(schema.transactions.date, endDate)
      )
    );

  // Previous month transactions
  const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
  const prevStartDate = `${prevYear}-${String(prevMonth).padStart(2, "0")}-01`;

  const prevTransactions = await db
    .select({
      amount: schema.transactions.amount,
      categoryName: schema.categories.name,
    })
    .from(schema.transactions)
    .leftJoin(schema.categories, eq(schema.transactions.categoryId, schema.categories.id))
    .where(
      and(
        eq(schema.transactions.userId, userId),
        gte(schema.transactions.date, prevStartDate),
        lte(schema.transactions.date, startDate)
      )
    );

  function summarize(txns: Array<{ amount: string; categoryName: string | null }>) {
    const byCategory: Record<string, number> = {};
    let total = 0;
    for (const t of txns) {
      const amount = parseFloat(t.amount);
      total += amount;
      const cat = t.categoryName || "Uncategorized";
      byCategory[cat] = (byCategory[cat] || 0) + amount;
    }
    return {
      totalSpent: total,
      transactionCount: txns.length,
      byCategory: Object.entries(byCategory).map(([name, total]) => ({ name, total })),
    };
  }

  const currentSummary = summarize(currentTransactions);
  const prevSummary = prevTransactions.length > 0 ? summarize(prevTransactions) : undefined;

  const aiService = new AIService(c.env.OPENAI_API_KEY);
  const insightText = await aiService.generateSpendingInsights(currentSummary, prevSummary);

  // Save insight
  const [saved] = await db
    .insert(schema.insights)
    .values({
      userId,
      type: "monthly_summary",
      content: insightText,
      period: `${currentYear}-${String(currentMonth).padStart(2, "0")}`,
    })
    .returning();

  return c.json({ insight: saved, raw: insightText });
});

// Get saved insights
insights.get("/", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");

  const userInsights = await db
    .select()
    .from(schema.insights)
    .where(eq(schema.insights.userId, userId))
    .orderBy(desc(schema.insights.generatedAt))
    .limit(10);

  return c.json({ insights: userInsights });
});

// Auto-categorize a transaction
insights.post("/categorize", async (c) => {
  const { merchant, amount } = await c.req.json<{
    merchant: string;
    amount: string;
  }>();

  if (!merchant) {
    return c.json({ error: "Merchant name is required" }, 400);
  }

  const aiService = new AIService(c.env.OPENAI_API_KEY);
  const category = await aiService.categorizeTransaction(merchant, amount || "0");

  // Find matching category in user's categories
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");

  const [matchedCategory] = await db
    .select()
    .from(schema.categories)
    .where(and(eq(schema.categories.userId, userId), eq(schema.categories.name, category)))
    .limit(1);

  return c.json({
    suggestedCategory: category,
    categoryId: matchedCategory?.id || null,
  });
});

// Scan receipt
insights.post("/scan-receipt", async (c) => {
  const { image } = await c.req.json<{ image: string }>();

  if (!image) {
    return c.json({ error: "Image data is required" }, 400);
  }

  const aiService = new AIService(c.env.OPENAI_API_KEY);
  const result = await aiService.scanReceipt(image);

  return c.json({ receipt: result });
});

export default insights;
