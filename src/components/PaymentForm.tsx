import React, { useState } from 'react';
import { Currency, FormErrors, PaymentPayload } from '../types/payment';
import {
  detectCardType,
  formatCardNumber,
  formatExpiry,
  isFormValid,
  validateField,
} from '../utils/cardUtils';
import { Lock } from 'lucide-react';

interface PaymentFormProps {
  onFormChange: (values: {
    cardholderName: string;
    cardNumber: string;
    expiry: string;
  }) => void;
  onSubmit: (payload: Omit<PaymentPayload, 'transactionId'>) => void;
  isProcessing: boolean;
}

export const PaymentForm: React.FC<PaymentFormProps> = ({
  onFormChange,
  onSubmit,
  isProcessing,
}) => {
  const [values, setValues] = useState({
    cardholderName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    amount: '',
  });
  const [currency, setCurrency] = useState<Currency>('INR');
  const [errors, setErrors] = useState<FormErrors>({});

  const cardType = detectCardType(values.cardNumber);

  const handleChange = (name: keyof typeof values, rawValue: string) => {
    let formatted = rawValue;

    if (name === 'cardNumber') {
      formatted = formatCardNumber(rawValue);
    } else if (name === 'expiry') {
      formatted = formatExpiry(rawValue);
    } else if (name === 'cvv') {
      const maxLen = cardType === 'amex' ? 4 : 3;
      formatted = rawValue.replace(/\D/g, '').slice(0, maxLen);
    }

    const updatedValues = { ...values, [name]: formatted };
    setValues(updatedValues);

    if (name === 'cardholderName' || name === 'cardNumber' || name === 'expiry') {
      onFormChange({
        cardholderName: updatedValues.cardholderName,
        cardNumber: updatedValues.cardNumber,
        expiry: updatedValues.expiry,
      });
    }

    const fieldError = validateField(name, formatted, {
      cardNumber: updatedValues.cardNumber,
    });
    setErrors((prev) => {
      const next = { ...prev, [name]: fieldError };
      // Re-validate CVV if card number changed (e.g. switched to/from Amex)
      if (name === 'cardNumber' && updatedValues.cvv) {
        next.cvv = validateField('cvv', updatedValues.cvv, {
          cardNumber: updatedValues.cardNumber,
        });
      }
      return next;
    });
  };

  const handleBlur = (name: keyof typeof values) => {
    const fieldError = validateField(name, values[name], {
      cardNumber: values.cardNumber,
    });
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
  };

  const formIsValid = isFormValid(values, errors);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formIsValid || isProcessing) return;

    onSubmit({
      cardholderName: values.cardholderName.trim(),
      cardNumber: values.cardNumber.replace(/\D/g, ''),
      expiry: values.expiry,
      cvv: values.cvv,
      amount: parseFloat(values.amount),
      currency,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Cardholder Name */}
      <div>
        <label
          htmlFor="cardholderName"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Cardholder Name
        </label>
        <input
          id="cardholderName"
          type="text"
          value={values.cardholderName}
          onChange={(e) => handleChange('cardholderName', e.target.value)}
          onBlur={() => handleBlur('cardholderName')}
          placeholder="John Doe"
          aria-invalid={!!errors.cardholderName}
          aria-describedby={errors.cardholderName ? 'cardholderName-error' : undefined}
          className={`w-full px-3.5 py-2.5 rounded-lg border text-slate-900 outline-none transition ${
            errors.cardholderName
              ? 'border-red-500 focus:ring-2 focus:ring-red-200'
              : 'border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
          }`}
        />
        {errors.cardholderName && (
          <p id="cardholderName-error" className="mt-1 text-xs text-red-600" role="alert">
            {errors.cardholderName}
          </p>
        )}
      </div>

      {/* Card Number */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <label
            htmlFor="cardNumber"
            className="block text-sm font-medium text-slate-700"
          >
            Card Number
          </label>
          {cardType !== 'unknown' && (
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              {cardType}
            </span>
          )}
        </div>
        <input
          id="cardNumber"
          type="text"
          inputMode="numeric"
          value={values.cardNumber}
          onChange={(e) => handleChange('cardNumber', e.target.value)}
          onBlur={() => handleBlur('cardNumber')}
          placeholder="4242 4242 4242 4242"
          aria-invalid={!!errors.cardNumber}
          aria-describedby={errors.cardNumber ? 'cardNumber-error' : undefined}
          className={`w-full px-3.5 py-2.5 rounded-lg border font-mono text-slate-900 outline-none transition ${
            errors.cardNumber
              ? 'border-red-500 focus:ring-2 focus:ring-red-200'
              : 'border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
          }`}
        />
        {errors.cardNumber && (
          <p id="cardNumber-error" className="mt-1 text-xs text-red-600" role="alert">
            {errors.cardNumber}
          </p>
        )}
      </div>

      {/* Expiry & CVV */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="expiry"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Expiry (MM/YY)
          </label>
          <input
            id="expiry"
            type="text"
            inputMode="numeric"
            value={values.expiry}
            onChange={(e) => handleChange('expiry', e.target.value)}
            onBlur={() => handleBlur('expiry')}
            placeholder="08/28"
            aria-invalid={!!errors.expiry}
            aria-describedby={errors.expiry ? 'expiry-error' : undefined}
            className={`w-full px-3.5 py-2.5 rounded-lg border font-mono text-slate-900 outline-none transition ${
              errors.expiry
                ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                : 'border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
            }`}
          />
          {errors.expiry && (
            <p id="expiry-error" className="mt-1 text-xs text-red-600" role="alert">
              {errors.expiry}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="cvv"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            CVV {cardType === 'amex' ? '(4 digits)' : '(3 digits)'}
          </label>
          <input
            id="cvv"
            type="password"
            inputMode="numeric"
            value={values.cvv}
            onChange={(e) => handleChange('cvv', e.target.value)}
            onBlur={() => handleBlur('cvv')}
            placeholder={cardType === 'amex' ? '1234' : '123'}
            aria-invalid={!!errors.cvv}
            aria-describedby={errors.cvv ? 'cvv-error' : undefined}
            className={`w-full px-3.5 py-2.5 rounded-lg border font-mono text-slate-900 outline-none transition ${
              errors.cvv
                ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                : 'border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
            }`}
          />
          {errors.cvv && (
            <p id="cvv-error" className="mt-1 text-xs text-red-600" role="alert">
              {errors.cvv}
            </p>
          )}
        </div>
      </div>

      {/* Amount & Currency */}
      <div>
        <label
          htmlFor="amount"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Amount
        </label>
        <div className="flex gap-2">
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            className="px-3 py-2.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 font-medium outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
          </select>
          <input
            id="amount"
            type="number"
            min="0.01"
            step="0.01"
            value={values.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
            onBlur={() => handleBlur('amount')}
            placeholder="1500.00"
            aria-invalid={!!errors.amount}
            aria-describedby={errors.amount ? 'amount-error' : undefined}
            className={`flex-1 px-3.5 py-2.5 rounded-lg border text-slate-900 outline-none transition ${
              errors.amount
                ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                : 'border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
            }`}
          />
        </div>
        {errors.amount && (
          <p id="amount-error" className="mt-1 text-xs text-red-600" role="alert">
            {errors.amount}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={!formIsValid || isProcessing}
        className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition shadow-sm"
      >
        <Lock className="w-4 h-4" />
        {isProcessing ? 'Processing...' : 'Pay Now'}
      </button>
    </form>
  );
};