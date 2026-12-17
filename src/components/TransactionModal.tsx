import React from 'react';
import { Transaction } from '../types/payment';
import { formatCurrency } from '../utils/cardUtils';
import { X } from 'lucide-react';

interface TransactionModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  transaction,
  onClose,
}) => {
  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 id="tx-modal-title" className="text-lg font-bold text-slate-900">
            Transaction Details
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-slate-500">Transaction ID</dt>
            <dd className="font-mono text-xs text-slate-900 break-all mt-0.5">
              {transaction.id}
            </dd>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-slate-500">Amount</dt>
              <dd className="font-semibold text-slate-900">
                {formatCurrency(transaction.amount, transaction.currency)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Status</dt>
              <dd className="font-semibold uppercase text-slate-900">
                {transaction.status}
              </dd>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-slate-500">Card</dt>
              <dd className="text-slate-900 uppercase">
                {transaction.cardType} •••• {transaction.cardLast4}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Attempts</dt>
              <dd className="text-slate-900">{transaction.attempts}</dd>
            </div>
          </div>
          <div>
            <dt className="text-slate-500">Cardholder</dt>
            <dd className="text-slate-900">{transaction.cardholderName}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Timestamp</dt>
            <dd className="text-slate-900">
              {new Date(transaction.timestamp).toLocaleString()}
            </dd>
          </div>
          {transaction.reason && (
            <div>
              <dt className="text-slate-500">Reason</dt>
              <dd className="text-red-600 font-medium">{transaction.reason}</dd>
            </div>
          )}
        </dl>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
        >
          Close
        </button>
      </div>
    </div>
  );
};