import { Hono } from "hono";
import { eq, and, desc, gte, lte, like } from "drizzle-orm";
import { createDb, schema } from "../db";
import { Env, authMiddleware } from "../middleware/auth";

const transactions = new Hono<Env>();
transactions.use("*", authMiddleware);

// List transactions with optional filters
transactions.get("/", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const { startDate, endDate, categoryId, search, limit: limitStr } = c.req.query();
  const limit = Math.min(parseInt(limitStr || "50"), 100);

  const conditions = [eq(schema.transactions.userId, userId)];
  if (startDate) conditions.push(gte(schema.transactions.date, startDate));
  if (endDate) conditions.push(lte(schema.transactions.date, endDate));
  if (categoryId) conditions.push(eq(schema.transactions.categoryId, categoryId));
  if (search) conditions.push(like(schema.transactions.merchant, `%${search}%`));

  const results = await db
    .select({
      id: schema.transactions.id,
      amount: schema.transactions.amount,
      merchant: schema.transactions.merchant,
      note: schema.transactions.note,
      date: schema.transactions.date,
      receiptUrl: schema.transactions.receiptUrl,
      isRecurring: schema.transactions.isRecurring,
      createdAt: schema.transactions.createdAt,
      categoryId: schema.transactions.categoryId,
      categoryName: schema.categories.name,
      categoryIcon: schema.categories.icon,
      categoryColor: schema.categories.color,
    })
    .from(schema.transactions)
    .leftJoin(schema.categories, eq(schema.transactions.categoryId, schema.categories.id))
    .where(and(...conditions))
    .orderBy(desc(schema.transactions.date))
    .limit(limit);

  return c.json({ transactions: results });
});

// Get single transaction
transactions.get("/:id", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const id = c.req.param("id");

  const [transaction] = await db
    .select()
    .from(schema.transactions)
    .where(and(eq(schema.transactions.id, id), eq(schema.transactions.userId, userId)))
    .limit(1);

  if (!transaction) {
    return c.json({ error: "Transaction not found" }, 404);
  }
  return c.json({ transaction });
});

// Create transaction
transactions.post("/", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const body = await c.req.json<{
    amount: string;
    categoryId?: string;
    merchant?: string;
    note?: string;
    date: string;
    receiptUrl?: string;
    isRecurring?: boolean;
  }>();

  if (!body.amount || !body.date) {
    return c.json({ error: "Amount and date are required" }, 400);
  }

  const [transaction] = await db
    .insert(schema.transactions)
    .values({
      userId,
      amount: body.amount,
      categoryId: body.categoryId || null,
      merchant: body.merchant || null,
      note: body.note || null,
      date: body.date,
      receiptUrl: body.receiptUrl || null,
      isRecurring: body.isRecurring || false,
    })
    .returning();

  return c.json({ transaction }, 201);
});

// Update transaction
transactions.put("/:id", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const id = c.req.param("id");
  const body = await c.req.json();

  const [existing] = await db
    .select({ id: schema.transactions.id })
    .from(schema.transactions)
    .where(and(eq(schema.transactions.id, id), eq(schema.transactions.userId, userId)))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Transaction not found" }, 404);
  }

  const [transaction] = await db
    .update(schema.transactions)
    .set({
      amount: body.amount,
      categoryId: body.categoryId,
      merchant: body.merchant,
      note: body.note,
      date: body.date,
      receiptUrl: body.receiptUrl,
      isRecurring: body.isRecurring,
    })
    .where(eq(schema.transactions.id, id))
    .returning();

  return c.json({ transaction });
});

// Delete transaction
transactions.delete("/:id", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const id = c.req.param("id");

  const [existing] = await db
    .select({ id: schema.transactions.id })
    .from(schema.transactions)
    .where(and(eq(schema.transactions.id, id), eq(schema.transactions.userId, userId)))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Transaction not found" }, 404);
  }

  await db.delete(schema.transactions).where(eq(schema.transactions.id, id));
  return c.json({ success: true });
});

// Get spending summary for a period
transactions.get("/summary/monthly", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const { month, year } = c.req.query();

  const now = new Date();
  const m = parseInt(month || String(now.getMonth() + 1));
  const y = parseInt(year || String(now.getFullYear()));
  const startDate = `${y}-${String(m).padStart(2, "0")}-01`;
  const endDate =
    m === 12
      ? `${y + 1}-01-01`
      : `${y}-${String(m + 1).padStart(2, "0")}-01`;

  const results = await db
    .select({
      id: schema.transactions.id,
      amount: schema.transactions.amount,
      categoryId: schema.transactions.categoryId,
      categoryName: schema.categories.name,
      categoryColor: schema.categories.color,
      date: schema.transactions.date,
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

  // Aggregate by category
  const byCategory: Record<
    string,
    { categoryId: string; name: string; color: string; total: number }
  > = {};
  let totalSpent = 0;

  for (const t of results) {
    const catId = t.categoryId || "uncategorized";
    const amount = parseFloat(t.amount);
    totalSpent += amount;
    if (!byCategory[catId]) {
      byCategory[catId] = {
        categoryId: catId,
        name: t.categoryName || "Uncategorized",
        color: t.categoryColor || "#BDC3C7",
        total: 0,
      };
    }
    byCategory[catId].total += amount;
  }

  return c.json({
    totalSpent,
    transactionCount: results.length,
    byCategory: Object.values(byCategory).sort((a, b) => b.total - a.total),
    month: m,
    year: y,
  });
});

export default transactions;
