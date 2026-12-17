import { useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { CardPreview } from './components/CardPreview';
import { PaymentForm } from './components/PaymentForm';
import { StatusScreen } from './components/StatusScreen';
import { TransactionHistory } from './components/TransactionHistory';
import { TransactionModal } from './components/TransactionModal';
import { usePaymentFlow } from './hooks/usePaymentFlow';
import { usePaymentStore } from './store/usePaymentStore';
import { PaymentPayload } from './types/payment';
import { detectCardType } from './utils/cardUtils';

export default function App() {
  const {
    status,
    currentTransactionId,
    attempts,
    maxAttempts,
    lastError,
    history,
    selectedTransaction,
    selectTransaction,
    resetFlow,
  } = usePaymentStore();

  const { executePayment } = usePaymentFlow();

  const [preview, setPreview] = useState({
    cardholderName: '',
    cardNumber: '',
    expiry: '',
  });

  const lastPayloadRef = useRef<Omit<PaymentPayload, 'transactionId'> | null>(null);

  const handlePaymentSubmit = (payload: Omit<PaymentPayload, 'transactionId'>) => {
    lastPayloadRef.current = payload;
    executePayment(payload, false);
  };

  const handleRetry = () => {
    if (lastPayloadRef.current) {
      executePayment(lastPayloadRef.current, true);
    }
  };

  const handleNewPayment = () => {
    lastPayloadRef.current = null;
    setPreview({ cardholderName: '', cardNumber: '', expiry: '' });
    resetFlow();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600 text-white shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                SecurePay Gateway
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Simulated Payment Flow & Lifecycle Demo
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Test Mode
          </span>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
            {status === 'idle' ? (
              <>
                <CardPreview
                  cardholderName={preview.cardholderName}
                  cardNumber={preview.cardNumber}
                  expiry={preview.expiry}
                  cardType={detectCardType(preview.cardNumber)}
                />
                <PaymentForm
                  onFormChange={setPreview}
                  onSubmit={handlePaymentSubmit}
                  isProcessing={false}
                />
              </>
            ) : (
              <StatusScreen
                status={status}
                transactionId={currentTransactionId}
                error={lastError}
                attempts={attempts}
                maxAttempts={maxAttempts}
                onRetry={handleRetry}
                onNewPayment={handleNewPayment}
              />
            )}
          </section>

          <aside className="lg:col-span-5">
            <TransactionHistory
              transactions={history}
              onSelect={selectTransaction}
            />
          </aside>
        </main>
      </div>

      <TransactionModal
        transaction={selectedTransaction}
        onClose={() => selectTransaction(null)}
      />
    </div>
  );
}