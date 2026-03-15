import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { Env } from "./middleware/auth";
import authRoutes from "./routes/auth";
import transactionRoutes from "./routes/transactions";
import budgetRoutes from "./routes/budgets";
import billRoutes from "./routes/bills";
import savingsRoutes from "./routes/savings";
import insightRoutes from "./routes/insights";
import categoryRoutes from "./routes/categories";

const app = new Hono<Env>();

// Middleware
app.use("*", logger());
app.use("*", cors());

// Health check
app.get("/", (c) => c.json({ status: "ok", service: "spendwise-api" }));

// Routes
app.route("/auth", authRoutes);
app.route("/transactions", transactionRoutes);
app.route("/budgets", budgetRoutes);
app.route("/bills", billRoutes);
app.route("/savings", savingsRoutes);
app.route("/insights", insightRoutes);
app.route("/categories", categoryRoutes);

// 404 handler
app.notFound((c) => c.json({ error: "Not found" }, 404));

// Error handler
app.onError((err, c) => {
  console.error("Unhandled error:", err);
  return c.json({ error: "Internal server error" }, 500);
});

export default app;
