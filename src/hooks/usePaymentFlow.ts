import { useRef } from 'react';
import { processPaymentGateway } from '../services/mockGateway';
import { usePaymentStore } from '../store/usePaymentStore';
import { PaymentPayload } from '../types/payment';
import { detectCardType } from '../utils/cardUtils';

export const usePaymentFlow = () => {
  const abortControllerRef = useRef<AbortController | null>(null);
  const {
    status,
    currentTransactionId,
    attempts,
    maxAttempts,
    setStatus,
    startNewTransaction,
    incrementAttempt,
    upsertTransaction,
  } = usePaymentStore();

  const executePayment = async (
    payloadWithoutId: Omit<PaymentPayload, 'transactionId'>,
    isRetry = false
  ) => {
    if (status === 'processing') return;

    const txId =
      isRetry && currentTransactionId
        ? currentTransactionId
        : crypto.randomUUID();

    if (isRetry) {
      if (attempts >= maxAttempts) return;
      incrementAttempt();
    } else {
      startNewTransaction(txId);
    }

    const attemptCount = isRetry ? attempts + 1 : 1;
    setStatus('processing');

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 6000);

    try {
      const response = await processPaymentGateway(
        { ...payloadWithoutId, transactionId: txId },
        controller.signal
      );

      clearTimeout(timeoutId);

      upsertTransaction({
        id: txId,
        amount: payloadWithoutId.amount,
        currency: payloadWithoutId.currency,
        status: response.status,
        timestamp: response.timestamp,
        attempts: attemptCount,
        cardLast4: payloadWithoutId.cardNumber.slice(-4),
        cardType: detectCardType(payloadWithoutId.cardNumber),
        cardholderName: payloadWithoutId.cardholderName,
        reason: response.reason,
      });

      setStatus(response.status, response.reason ?? null);
    } catch (err) {
      clearTimeout(timeoutId);
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      const friendlyMessage = isTimeout
        ? 'The payment request timed out. Please try again.'
        : 'A network error occurred. Please check your connection and try again.';

      upsertTransaction({
        id: txId,
        amount: payloadWithoutId.amount,
        currency: payloadWithoutId.currency,
        status: 'timeout',
        timestamp: new Date().toISOString(),
        attempts: attemptCount,
        cardLast4: payloadWithoutId.cardNumber.slice(-4),
        cardType: detectCardType(payloadWithoutId.cardNumber),
        cardholderName: payloadWithoutId.cardholderName,
        reason: friendlyMessage,
      });

      setStatus('timeout', friendlyMessage);
    }
  };

  return { executePayment };
};