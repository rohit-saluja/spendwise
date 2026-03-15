import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { hash, compare } from "bcryptjs";
import { createDb, schema } from "../db";
import { Env, signJwt, authMiddleware } from "../middleware/auth";

const auth = new Hono<Env>();

auth.post("/signup", async (c) => {
  const { email, password, name } = await c.req.json<{
    email: string;
    password: string;
    name?: string;
  }>();

  if (!email || !password) {
    return c.json({ error: "Email and password are required" }, 400);
  }
  if (password.length < 8) {
    return c.json({ error: "Password must be at least 8 characters" }, 400);
  }

  const db = createDb(c.env.DATABASE_URL);

  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, email.toLowerCase()))
    .limit(1);

  if (existing.length > 0) {
    return c.json({ error: "Email already registered" }, 409);
  }

  const passwordHash = await hash(password, 12);
  const [user] = await db
    .insert(schema.users)
    .values({
      email: email.toLowerCase(),
      passwordHash,
      name: name || null,
    })
    .returning({ id: schema.users.id, email: schema.users.email, name: schema.users.name });

  // Create default categories for the user
  const defaultCategories = [
    { name: "Food & Dining", icon: "restaurant", color: "#FF6B6B" },
    { name: "Transportation", icon: "car", color: "#4ECDC4" },
    { name: "Shopping", icon: "cart", color: "#45B7D1" },
    { name: "Entertainment", icon: "film", color: "#96CEB4" },
    { name: "Bills & Utilities", icon: "flash", color: "#FFEAA7" },
    { name: "Health", icon: "medkit", color: "#DDA0DD" },
    { name: "Education", icon: "school", color: "#98D8C8" },
    { name: "Travel", icon: "airplane", color: "#F7DC6F" },
    { name: "Groceries", icon: "basket", color: "#82E0AA" },
    { name: "Housing", icon: "home", color: "#AED6F1" },
    { name: "Personal", icon: "person", color: "#D7BDE2" },
    { name: "Other", icon: "ellipsis-horizontal", color: "#BDC3C7" },
  ];

  await db.insert(schema.categories).values(
    defaultCategories.map((cat) => ({
      userId: user.id,
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
      isDefault: true,
    }))
  );

  const token = await signJwt(user.id, c.env.JWT_SECRET);
  return c.json({ user, token }, 201);
});

auth.post("/login", async (c) => {
  const { email, password } = await c.req.json<{
    email: string;
    password: string;
  }>();

  if (!email || !password) {
    return c.json({ error: "Email and password are required" }, 400);
  }

  const db = createDb(c.env.DATABASE_URL);
  const [user] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, email.toLowerCase()))
    .limit(1);

  if (!user) {
    return c.json({ error: "Invalid email or password" }, 401);
  }

  const valid = await compare(password, user.passwordHash);
  if (!valid) {
    return c.json({ error: "Invalid email or password" }, 401);
  }

  const token = await signJwt(user.id, c.env.JWT_SECRET);
  return c.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      currency: user.currency,
      subscriptionTier: user.subscriptionTier,
    },
    token,
  });
});

auth.get("/me", authMiddleware, async (c) => {
  const db = createDb(c.env.DATABASE_URL);
  const userId = c.get("userId");

  const [user] = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      name: schema.users.name,
      currency: schema.users.currency,
      subscriptionTier: schema.users.subscriptionTier,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  return c.json({ user });
});

export default auth;
