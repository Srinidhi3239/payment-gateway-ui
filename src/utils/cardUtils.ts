import { CardType, FormErrors } from '../types/payment';

export const detectCardType = (number: string): CardType => {
  const digits = number.replace(/\D/g, '');
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'mastercard';
  if (/^3[47]/.test(digits)) return 'amex';
  return 'unknown';
};

export const formatCardNumber = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};

export const formatExpiry = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
};

export const formatCurrency = (amount: number, currency: 'INR' | 'USD'): string => {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const validateField = (
  name: string,
  value: string,
  allValues: { cardNumber: string }
): string | undefined => {
  switch (name) {
    case 'cardholderName':
      if (!value.trim()) return 'Cardholder name is required.';
      if (value.trim().length < 2) return 'Enter a valid full name.';
      return undefined;

    case 'cardNumber': {
      const digits = value.replace(/\D/g, '');
      const type = detectCardType(digits);
      const expectedLength = type === 'amex' ? 15 : 16;
      if (!digits) return 'Card number is required.';
      if (digits.length !== expectedLength) {
        return `Card number must be ${expectedLength} digits.`;
      }
      return undefined;
    }

    case 'expiry': {
      if (!/^\d{2}\/\d{2}$/.test(value)) return 'Use MM/YY format.';
      const [mm, yy] = value.split('/').map(Number);
      if (mm < 1 || mm > 12) return 'Month must be between 01 and 12.';
      const now = new Date();
      const currentYear = now.getFullYear() % 100;
      const currentMonth = now.getMonth() + 1;
      if (yy < currentYear || (yy === currentYear && mm < currentMonth)) {
        return 'Card has expired.';
      }
      return undefined;
    }

    case 'cvv': {
      const type = detectCardType(allValues.cardNumber);
      const requiredLen = type === 'amex' ? 4 : 3;
      if (!/^\d+$/.test(value)) return 'CVV must contain only numbers.';
      if (value.length !== requiredLen) {
        return `CVV must be ${requiredLen} digits${type === 'amex' ? ' for Amex' : ''}.`;
      }
      return undefined;
    }

    case 'amount': {
      const num = parseFloat(value);
      if (!value || isNaN(num) || num <= 0) return 'Enter an amount greater than 0.';
      return undefined;
    }

    default:
      return undefined;
  }
};

export const isFormValid = (
  fields: Record<string, string>,
  errors: FormErrors
): boolean => {
  const allFilled = Object.values(fields).every((v) => v.trim().length > 0);
  const noErrors = Object.values(errors).every((e) => !e);
  return allFilled && noErrors;
};