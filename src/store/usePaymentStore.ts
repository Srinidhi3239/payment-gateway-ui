import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PaymentStatus, Transaction } from '../types/payment';

interface PaymentState {
  status: PaymentStatus;
  currentTransactionId: string | null;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
  history: Transaction[];
  selectedTransaction: Transaction | null;

  setStatus: (status: PaymentStatus, error?: string | null) => void;
  startNewTransaction: (id: string) => void;
  incrementAttempt: () => void;
  upsertTransaction: (tx: Transaction) => void;
  selectTransaction: (tx: Transaction | null) => void;
  resetFlow: () => void;
}

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set) => ({
      status: 'idle',
      currentTransactionId: null,
      attempts: 0,
      maxAttempts: 3,
      lastError: null,
      history: [],
      selectedTransaction: null,

      setStatus: (status, error = null) => set({ status, lastError: error }),
      startNewTransaction: (id) =>
        set({ currentTransactionId: id, attempts: 1, lastError: null }),
      incrementAttempt: () =>
        set((state) => ({ attempts: state.attempts + 1, lastError: null })),
      upsertTransaction: (tx) =>
        set((state) => {
          const exists = state.history.some((item) => item.id === tx.id);
          return {
            history: exists
              ? state.history.map((item) => (item.id === tx.id ? tx : item))
              : [tx, ...state.history],
          };
        }),
      selectTransaction: (tx) => set({ selectedTransaction: tx }),
      resetFlow: () =>
        set({
          status: 'idle',
          currentTransactionId: null,
          attempts: 0,
          lastError: null,
        }),
    }),
    {
      name: 'payment-gateway-history',
      partialize: (state) => ({ history: state.history }),
    }
  )
);