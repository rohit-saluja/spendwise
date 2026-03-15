import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { createDb, schema } from "../db";
import { Env, authMiddleware } from "../middleware/auth";

const categories = new Hono<Env>();
categories.use("*", authMiddleware);

categories.get("/", async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");

  const userCategories = await db
    .select()
    .from(schema.categories)
    .where(eq(schema.categories.userId, userId));

  return c.json({ categories: userCategories });
});

export default categories;
