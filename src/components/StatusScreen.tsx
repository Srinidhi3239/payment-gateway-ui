import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Clock, Loader2, RefreshCw, XCircle } from 'lucide-react';
import { PaymentStatus } from '../types/payment';

interface StatusScreenProps {
  status: Exclude<PaymentStatus, 'idle'>;
  transactionId: string | null;
  error: string | null;
  attempts: number;
  maxAttempts: number;
  onRetry: () => void;
  onNewPayment: () => void;
}

export const StatusScreen: React.FC<StatusScreenProps> = ({
  status,
  transactionId,
  error,
  attempts,
  maxAttempts,
  onRetry,
  onNewPayment,
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [status]);

  const canRetry = (status === 'failed' || status === 'timeout') && attempts < maxAttempts;
  const maxRetriesReached =
    (status === 'failed' || status === 'timeout') && attempts >= maxAttempts;

  return (
    <div className="flex flex-col items-center text-center py-8 px-4 space-y-4">
      {status === 'processing' && (
        <>
          <Loader2 className="w-14 h-14 text-blue-600 animate-spin" />
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-xl font-bold text-slate-900 outline-none"
          >
            Processing Payment...
          </h2>
          <p className="text-sm text-slate-600 max-w-xs">
            Please do not refresh or close this window while we confirm your transaction.
          </p>
        </>
      )}

      {status === 'success' && (
        <>
          <CheckCircle2 className="w-16 h-16 text-emerald-500" />
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-bold text-slate-900 outline-none"
          >
            Payment Successful
          </h2>
          <p className="text-sm text-slate-600">
            Your payment has been processed securely.
          </p>
        </>
      )}

      {status === 'failed' && (
        <>
          <XCircle className="w-16 h-16 text-red-500" />
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-bold text-slate-900 outline-none"
          >
            {maxRetriesReached ? 'Payment Permanently Failed' : 'Payment Failed'}
          </h2>
          <p className="text-sm text-red-600 font-medium">
            {error || 'The transaction could not be completed.'}
          </p>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Attempt {attempts} of {maxAttempts}
          </p>
        </>
      )}

      {status === 'timeout' && (
        <>
          <Clock className="w-16 h-16 text-amber-500" />
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-bold text-slate-900 outline-none"
          >
            {maxRetriesReached ? 'Payment Timed Out' : 'Request Timed Out'}
          </h2>
          <p className="text-sm text-amber-700 font-medium">
            {error || 'The payment gateway took too long to respond.'}
          </p>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Attempt {attempts} of {maxAttempts}
          </p>
        </>
      )}

      {transactionId && (
        <div className="w-full max-w-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">Transaction ID:</span>{' '}
          <span className="font-mono break-all">{transactionId}</span>
        </div>
      )}

      {maxRetriesReached && (
        <p className="text-sm text-red-600 max-w-sm">
          Maximum retry attempts ({maxAttempts}) reached for this transaction. Please start a new payment.
        </p>
      )}

      {status !== 'processing' && (
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs pt-2">
          {canRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Payment
            </button>
          )}
          <button
            type="button"
            onClick={onNewPayment}
            className="flex-1 py-2.5 px-4 rounded-xl font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
          >
            New Payment
          </button>
        </div>
      )}
    </div>
  );
};