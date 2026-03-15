import { create } from "zustand";
import { api } from "../services/api";
import type { Transaction, SpendingSummary } from "../types";

interface TransactionState {
  transactions: Transaction[];
  summary: SpendingSummary | null;
  isLoading: boolean;

  fetchTransactions: (params?: {
    startDate?: string;
    endDate?: string;
    categoryId?: string;
    search?: string;
  }) => Promise<void>;
  fetchSummary: (month?: number, year?: number) => Promise<void>;
  addTransaction: (data: {
    amount: string;
    categoryId?: string;
    merchant?: string;
    note?: string;
    date: string;
    isRecurring?: boolean;
  }) => Promise<Transaction>;
  deleteTransaction: (id: string) => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set) => ({
  transactions: [],
  summary: null,
  isLoading: false,

  fetchTransactions: async (params) => {
    set({ isLoading: true });
    try {
      const { transactions } = await api.getTransactions(params);
      set({ transactions, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchSummary: async (month, year) => {
    try {
      const summary = await api.getMonthlySummary(month, year);
      set({ summary });
    } catch {
      // ignore
    }
  },

  addTransaction: async (data) => {
    const { transaction } = await api.createTransaction(data);
    set((state) => ({
      transactions: [transaction, ...state.transactions],
    }));
    return transaction;
  },

  deleteTransaction: async (id) => {
    await api.deleteTransaction(id);
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    }));
  },
}));
