import { API_URL } from "../utils/constants";
import type {
  User,
  Transaction,
  Budget,
  Bill,
  SavingsGoal,
  SpendingSummary,
  Insight,
  Category,
} from "../types";

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };
    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: "Request failed" }));
      throw new Error((error as { error: string }).error || `HTTP ${res.status}`);
    }

    return res.json() as Promise<T>;
  }

  // Auth
  async signup(email: string, password: string, name?: string) {
    return this.request<{ user: User; token: string }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    });
  }

  async login(email: string, password: string) {
    return this.request<{ user: User; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  async getMe() {
    return this.request<{ user: User }>("/auth/me");
  }

  // Transactions
  async getTransactions(params?: {
    startDate?: string;
    endDate?: string;
    categoryId?: string;
    search?: string;
    limit?: number;
  }) {
    const query = new URLSearchParams();
    if (params?.startDate) query.set("startDate", params.startDate);
    if (params?.endDate) query.set("endDate", params.endDate);
    if (params?.categoryId) query.set("categoryId", params.categoryId);
    if (params?.search) query.set("search", params.search);
    if (params?.limit) query.set("limit", String(params.limit));

    const qs = query.toString();
    return this.request<{ transactions: Transaction[] }>(
      `/transactions${qs ? `?${qs}` : ""}`
    );
  }

  async createTransaction(data: {
    amount: string;
    categoryId?: string;
    merchant?: string;
    note?: string;
    date: string;
    isRecurring?: boolean;
  }) {
    return this.request<{ transaction: Transaction }>("/transactions", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateTransaction(id: string, data: Partial<Transaction>) {
    return this.request<{ transaction: Transaction }>(`/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteTransaction(id: string) {
    return this.request<{ success: boolean }>(`/transactions/${id}`, {
      method: "DELETE",
    });
  }

  async getMonthlySummary(month?: number, year?: number) {
    const query = new URLSearchParams();
    if (month) query.set("month", String(month));
    if (year) query.set("year", String(year));
    const qs = query.toString();
    return this.request<SpendingSummary>(
      `/transactions/summary/monthly${qs ? `?${qs}` : ""}`
    );
  }

  // Budgets
  async getBudgets() {
    return this.request<{ budgets: Budget[] }>("/budgets");
  }

  async createBudget(data: { categoryId: string; limitAmount: string; period?: string }) {
    return this.request<{ budget: Budget }>("/budgets", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateBudget(id: string, data: { limitAmount?: string; period?: string }) {
    return this.request<{ budget: Budget }>(`/budgets/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteBudget(id: string) {
    return this.request<{ success: boolean }>(`/budgets/${id}`, {
      method: "DELETE",
    });
  }

  // Bills
  async getBills() {
    return this.request<{ bills: Bill[] }>("/bills");
  }

  async createBill(data: {
    name: string;
    amount: string;
    dueDate: number;
    frequency?: string;
    reminderDaysBefore?: number;
  }) {
    return this.request<{ bill: Bill }>("/bills", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateBill(id: string, data: Partial<Bill>) {
    return this.request<{ bill: Bill }>(`/bills/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteBill(id: string) {
    return this.request<{ success: boolean }>(`/bills/${id}`, {
      method: "DELETE",
    });
  }

  // Savings
  async getSavingsGoals() {
    return this.request<{ goals: SavingsGoal[] }>("/savings");
  }

  async createSavingsGoal(data: {
    name: string;
    targetAmount: string;
    currentAmount?: string;
    deadline?: string;
  }) {
    return this.request<{ goal: SavingsGoal }>("/savings", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async depositToGoal(id: string, amount: string) {
    return this.request<{ goal: SavingsGoal }>(`/savings/${id}/deposit`, {
      method: "POST",
      body: JSON.stringify({ amount }),
    });
  }

  async deleteSavingsGoal(id: string) {
    return this.request<{ success: boolean }>(`/savings/${id}`, {
      method: "DELETE",
    });
  }

  // Insights
  async getInsights() {
    return this.request<{ insights: Insight[] }>("/insights");
  }

  async generateInsights() {
    return this.request<{ insight: Insight; raw: string }>("/insights/generate", {
      method: "POST",
    });
  }

  async categorizeTransaction(merchant: string, amount: string) {
    return this.request<{ suggestedCategory: string; categoryId: string | null }>(
      "/insights/categorize",
      { method: "POST", body: JSON.stringify({ merchant, amount }) }
    );
  }

  async scanReceipt(imageBase64: string) {
    return this.request<{
      receipt: {
        amount: string | null;
        merchant: string | null;
        date: string | null;
        items: string[];
      };
    }>("/insights/scan-receipt", {
      method: "POST",
      body: JSON.stringify({ image: imageBase64 }),
    });
  }

  // Categories
  async getCategories() {
    // Categories come through the auth signup or can be fetched from transactions
    return this.request<{ categories: Category[] }>("/categories");
  }
}

export const api = new ApiClient();
