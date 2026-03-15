import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { createDb, schema } from "../db";
import { Env, authMiddleware } from "../middleware/auth";

const savings = new Hono<Env>();
savings.use("*", authMiddleware);

savings.get("/", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");

  const goals = await db
    .select()
    .from(schema.savingsGoals)
    .where(eq(schema.savingsGoals.userId, userId));

  const goalsWithProgress = goals.map((goal) => {
    const target = parseFloat(goal.targetAmount);
    const current = parseFloat(goal.currentAmount || "0");
    const remaining = target - current;
    const percentComplete = target > 0 ? (current / target) * 100 : 0;

    let monthsRemaining: number | null = null;
    if (goal.deadline) {
      const deadline = new Date(goal.deadline);
      const now = new Date();
      monthsRemaining = Math.max(
        0,
        (deadline.getFullYear() - now.getFullYear()) * 12 +
          (deadline.getMonth() - now.getMonth())
      );
    }

    return {
      ...goal,
      remaining,
      percentComplete: Math.min(percentComplete, 100),
      monthsRemaining,
      monthlyTarget:
        monthsRemaining && monthsRemaining > 0 ? remaining / monthsRemaining : null,
    };
  });

  return c.json({ goals: goalsWithProgress });
});

savings.post("/", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const body = await c.req.json<{
    name: string;
    targetAmount: string;
    currentAmount?: string;
    deadline?: string;
  }>();

  if (!body.name || !body.targetAmount) {
    return c.json({ error: "Name and target amount are required" }, 400);
  }

  const [goal] = await db
    .insert(schema.savingsGoals)
    .values({
      userId,
      name: body.name,
      targetAmount: body.targetAmount,
      currentAmount: body.currentAmount || "0",
      deadline: body.deadline || null,
    })
    .returning();

  return c.json({ goal }, 201);
});

savings.put("/:id", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const id = c.req.param("id");
  const body = await c.req.json();

  const [existing] = await db
    .select({ id: schema.savingsGoals.id })
    .from(schema.savingsGoals)
    .where(and(eq(schema.savingsGoals.id, id), eq(schema.savingsGoals.userId, userId)))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Savings goal not found" }, 404);
  }

  const [goal] = await db
    .update(schema.savingsGoals)
    .set({
      name: body.name,
      targetAmount: body.targetAmount,
      currentAmount: body.currentAmount,
      deadline: body.deadline,
    })
    .where(eq(schema.savingsGoals.id, id))
    .returning();

  return c.json({ goal });
});

// Add funds to a savings goal
savings.post("/:id/deposit", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const id = c.req.param("id");
  const { amount } = await c.req.json<{ amount: string }>();

  const [goal] = await db
    .select()
    .from(schema.savingsGoals)
    .where(and(eq(schema.savingsGoals.id, id), eq(schema.savingsGoals.userId, userId)))
    .limit(1);

  if (!goal) {
    return c.json({ error: "Savings goal not found" }, 404);
  }

  const newAmount = parseFloat(goal.currentAmount || "0") + parseFloat(amount);

  const [updated] = await db
    .update(schema.savingsGoals)
    .set({ currentAmount: String(newAmount) })
    .where(eq(schema.savingsGoals.id, id))
    .returning();

  return c.json({ goal: updated });
});

savings.delete("/:id", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const id = c.req.param("id");

  const [existing] = await db
    .select({ id: schema.savingsGoals.id })
    .from(schema.savingsGoals)
    .where(and(eq(schema.savingsGoals.id, id), eq(schema.savingsGoals.userId, userId)))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Savings goal not found" }, 404);
  }

  await db.delete(schema.savingsGoals).where(eq(schema.savingsGoals.id, id));
  return c.json({ success: true });
});

export default savings;
