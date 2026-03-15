import { Hono } from "hono";
import { eq, and, gte, lte } from "drizzle-orm";
import { createDb, schema } from "../db";
import { Env, authMiddleware } from "../middleware/auth";

const budgets = new Hono<Env>();
budgets.use("*", authMiddleware);

// List all budgets with current spending
budgets.get("/", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");

  const userBudgets = await db
    .select({
      id: schema.budgets.id,
      limitAmount: schema.budgets.limitAmount,
      period: schema.budgets.period,
      categoryId: schema.budgets.categoryId,
      categoryName: schema.categories.name,
      categoryIcon: schema.categories.icon,
      categoryColor: schema.categories.color,
    })
    .from(schema.budgets)
    .leftJoin(schema.categories, eq(schema.budgets.categoryId, schema.categories.id))
    .where(eq(schema.budgets.userId, userId));

  // Get current month spending per category
  const now = new Date();
  const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const endMonth = now.getMonth() + 2;
  const endDate =
    endMonth > 12
      ? `${now.getFullYear() + 1}-01-01`
      : `${now.getFullYear()}-${String(endMonth).padStart(2, "0")}-01`;

  const spending = await db
    .select({
      categoryId: schema.transactions.categoryId,
      amount: schema.transactions.amount,
    })
    .from(schema.transactions)
    .where(
      and(
        eq(schema.transactions.userId, userId),
        gte(schema.transactions.date, startDate),
        lte(schema.transactions.date, endDate)
      )
    );

  const spendingByCategory: Record<string, number> = {};
  for (const s of spending) {
    const catId = s.categoryId || "uncategorized";
    spendingByCategory[catId] = (spendingByCategory[catId] || 0) + parseFloat(s.amount);
  }

  const budgetsWithSpending = userBudgets.map((b) => ({
    ...b,
    spent: spendingByCategory[b.categoryId || ""] || 0,
    remaining: parseFloat(b.limitAmount) - (spendingByCategory[b.categoryId || ""] || 0),
    percentUsed:
      ((spendingByCategory[b.categoryId || ""] || 0) / parseFloat(b.limitAmount)) * 100,
  }));

  return c.json({ budgets: budgetsWithSpending });
});

// Create budget
budgets.post("/", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const body = await c.req.json<{
    categoryId: string;
    limitAmount: string;
    period?: string;
  }>();

  if (!body.categoryId || !body.limitAmount) {
    return c.json({ error: "Category and limit amount are required" }, 400);
  }

  // Check for existing budget on this category
  const [existing] = await db
    .select({ id: schema.budgets.id })
    .from(schema.budgets)
    .where(
      and(eq(schema.budgets.userId, userId), eq(schema.budgets.categoryId, body.categoryId))
    )
    .limit(1);

  if (existing) {
    return c.json({ error: "Budget already exists for this category" }, 409);
  }

  const [budget] = await db
    .insert(schema.budgets)
    .values({
      userId,
      categoryId: body.categoryId,
      limitAmount: body.limitAmount,
      period: body.period || "monthly",
    })
    .returning();

  return c.json({ budget }, 201);
});

// Update budget
budgets.put("/:id", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const id = c.req.param("id");
  const body = await c.req.json<{ limitAmount?: string; period?: string }>();

  const [existing] = await db
    .select({ id: schema.budgets.id })
    .from(schema.budgets)
    .where(and(eq(schema.budgets.id, id), eq(schema.budgets.userId, userId)))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Budget not found" }, 404);
  }

  const [budget] = await db
    .update(schema.budgets)
    .set({ limitAmount: body.limitAmount, period: body.period })
    .where(eq(schema.budgets.id, id))
    .returning();

  return c.json({ budget });
});

// Delete budget
budgets.delete("/:id", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const id = c.req.param("id");

  const [existing] = await db
    .select({ id: schema.budgets.id })
    .from(schema.budgets)
    .where(and(eq(schema.budgets.id, id), eq(schema.budgets.userId, userId)))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Budget not found" }, 404);
  }

  await db.delete(schema.budgets).where(eq(schema.budgets.id, id));
  return c.json({ success: true });
});

export default budgets;
