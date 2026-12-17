import React from 'react';
import { Transaction } from '../types/payment';
import { formatCurrency } from '../utils/cardUtils';
import { History } from 'lucide-react';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onSelect: (tx: Transaction) => void;
}

const STATUS_STYLES: Record<Transaction['status'], string> = {
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
  timeout: 'bg-amber-50 text-amber-700 border-amber-200',
};

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
  onSelect,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <History className="w-5 h-5 text-slate-600" />
        <h2 className="text-lg font-bold text-slate-900">Transaction History</h2>
      </div>

      {transactions.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-8">
          No transactions yet. Submit a payment to see your history here.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
          {transactions.map((tx) => (
            <li key={tx.id}>
              <button
                type="button"
                onClick={() => onSelect(tx)}
                className="w-full text-left py-3.5 px-2 hover:bg-slate-50 rounded-lg transition flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-mono text-slate-500 truncate">
                    ID: {tx.id.slice(0, 8)}...
                  </p>
                  <p className="text-sm font-semibold text-slate-900">
                    {formatCurrency(tx.amount, tx.currency)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Date(tx.timestamp).toLocaleString()}
                  </p>
                </div>

                <span
                  className={`shrink-0 text-xs font-semibold uppercase px-2.5 py-1 rounded-full border ${
                    STATUS_STYLES[tx.status]
                  }`}
                >
                  {tx.status}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};