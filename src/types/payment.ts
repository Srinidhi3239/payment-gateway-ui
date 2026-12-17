export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';
export type Currency = 'INR' | 'USD';
export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

export interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  cardNumber: string; // digits only
  expiry: string;     // MM/YY
  cvv: string;
  amount: number;
  currency: Currency;
}

export interface GatewayResponse {
  status: 'success' | 'failed';
  transactionId: string;
  reason?: string;
  timestamp: string;
}

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: Exclude<PaymentStatus, 'idle' | 'processing'>;
  timestamp: string;
  attempts: number;
  cardLast4: string;
  cardType: CardType;
  cardholderName: string;
  reason?: string;
}

export interface FormErrors {
  cardholderName?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  amount?: string;
}