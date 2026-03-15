import { create } from "zustand";
import { api } from "../services/api";
import type { Budget } from "../types";

interface BudgetState {
  budgets: Budget[];
  isLoading: boolean;

  fetchBudgets: () => Promise<void>;
  addBudget: (data: {
    categoryId: string;
    limitAmount: string;
    period?: string;
  }) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
}

export const useBudgetStore = create<BudgetState>((set) => ({
  budgets: [],
  isLoading: false,

  fetchBudgets: async () => {
    set({ isLoading: true });
    try {
      const { budgets } = await api.getBudgets();
      set({ budgets, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addBudget: async (data) => {
    const { budget } = await api.createBudget(data);
    set((state) => ({ budgets: [...state.budgets, budget] }));
  },

  deleteBudget: async (id) => {
    await api.deleteBudget(id);
    set((state) => ({
      budgets: state.budgets.filter((b) => b.id !== id),
    }));
  },
}));
