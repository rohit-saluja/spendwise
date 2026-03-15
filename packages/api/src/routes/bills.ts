import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { createDb, schema } from "../db";
import { Env, authMiddleware } from "../middleware/auth";

const bills = new Hono<Env>();
bills.use("*", authMiddleware);

bills.get("/", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");

  const userBills = await db
    .select()
    .from(schema.bills)
    .where(eq(schema.bills.userId, userId));

  // Add next due date info
  const now = new Date();
  const currentDay = now.getDate();

  const billsWithDue = userBills.map((bill) => {
    const dueDay = bill.dueDate;
    const daysUntilDue =
      dueDay >= currentDay ? dueDay - currentDay : 30 - currentDay + dueDay;
    return {
      ...bill,
      daysUntilDue,
      isDueSoon: daysUntilDue <= (bill.reminderDaysBefore || 3),
      isOverdue: daysUntilDue === 0,
    };
  });

  return c.json({ bills: billsWithDue });
});

bills.post("/", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const body = await c.req.json<{
    name: string;
    amount: string;
    dueDate: number;
    frequency?: string;
    reminderDaysBefore?: number;
  }>();

  if (!body.name || !body.amount || !body.dueDate) {
    return c.json({ error: "Name, amount, and due date are required" }, 400);
  }

  const [bill] = await db
    .insert(schema.bills)
    .values({
      userId,
      name: body.name,
      amount: body.amount,
      dueDate: body.dueDate,
      frequency: body.frequency || "monthly",
      reminderDaysBefore: body.reminderDaysBefore ?? 3,
    })
    .returning();

  return c.json({ bill }, 201);
});

bills.put("/:id", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const id = c.req.param("id");
  const body = await c.req.json();

  const [existing] = await db
    .select({ id: schema.bills.id })
    .from(schema.bills)
    .where(and(eq(schema.bills.id, id), eq(schema.bills.userId, userId)))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Bill not found" }, 404);
  }

  const [bill] = await db
    .update(schema.bills)
    .set({
      name: body.name,
      amount: body.amount,
      dueDate: body.dueDate,
      frequency: body.frequency,
      reminderDaysBefore: body.reminderDaysBefore,
      isActive: body.isActive,
    })
    .where(eq(schema.bills.id, id))
    .returning();

  return c.json({ bill });
});

bills.delete("/:id", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");
  const id = c.req.param("id");

  const [existing] = await db
    .select({ id: schema.bills.id })
    .from(schema.bills)
    .where(and(eq(schema.bills.id, id), eq(schema.bills.userId, userId)))
    .limit(1);

  if (!existing) {
    return c.json({ error: "Bill not found" }, 404);
  }

  await db.delete(schema.bills).where(eq(schema.bills.id, id));
  return c.json({ success: true });
});

export default bills;
