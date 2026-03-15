export interface User {
  id: string;
  email: string;
  name: string | null;
  currency: string | null;
  subscriptionTier: string | null;
}

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  isDefault: boolean;
}

export interface Transaction {
  id: string;
  amount: string;
  merchant: string | null;
  note: string | null;
  date: string;
  receiptUrl: string | null;
  isRecurring: boolean;
  categoryId: string | null;
  categoryName?: string | null;
  categoryIcon?: string | null;
  categoryColor?: string | null;
  createdAt: string;
}

export interface Budget {
  id: string;
  categoryId: string | null;
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
  limitAmount: string;
  period: string;
  spent: number;
  remaining: number;
  percentUsed: number;
}

export interface Bill {
  id: string;
  name: string;
  amount: string;
  dueDate: number;
  frequency: string;
  reminderDaysBefore: number | null;
  isActive: boolean;
  daysUntilDue: number;
  isDueSoon: boolean;
  isOverdue: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: string;
  currentAmount: string | null;
  deadline: string | null;
  remaining: number;
  percentComplete: number;
  monthsRemaining: number | null;
  monthlyTarget: number | null;
}

export interface SpendingSummary {
  totalSpent: number;
  transactionCount: number;
  byCategory: Array<{
    categoryId: string;
    name: string;
    color: string;
    total: number;
  }>;
  month: number;
  year: number;
}

export interface Insight {
  id: string;
  type: string;
  content: string;
  period: string | null;
  generatedAt: string;
}
