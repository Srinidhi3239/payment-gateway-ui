import { GatewayResponse, PaymentPayload } from '../types/payment';

const FAILURE_REASONS = [
  'Insufficient funds',
  'Card declined by issuer',
  'Bank server temporarily unavailable',
];

export const processPaymentGateway = (
  payload: PaymentPayload,
  signal: AbortSignal
): Promise<GatewayResponse> => {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      return reject(new DOMException('Payment timed out', 'AbortError'));
    }

    const roll = Math.random();
    let delay = 2000;
    let outcome: 'success' | 'failed' | 'timeout' = 'success';

    if (roll < 0.6) {
      outcome = 'success';
      delay = 2000;
    } else if (roll < 0.85) {
      outcome = 'failed';
      delay = 2000;
    } else {
      outcome = 'timeout';
      delay = 8000;
    }

    const timer = setTimeout(() => {
      if (outcome === 'success') {
        resolve({
          status: 'success',
          transactionId: payload.transactionId,
          timestamp: new Date().toISOString(),
        });
      } else if (outcome === 'failed') {
        const reason =
          FAILURE_REASONS[Math.floor(Math.random() * FAILURE_REASONS.length)];
        resolve({
          status: 'failed',
          transactionId: payload.transactionId,
          reason,
          timestamp: new Date().toISOString(),
        });
      } else {
        resolve({
          status: 'failed',
          transactionId: payload.transactionId,
          reason: 'Gateway did not respond in time',
          timestamp: new Date().toISOString(),
        });
      }
    }, delay);

    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Payment timed out', 'AbortError'));
    });
  });
};