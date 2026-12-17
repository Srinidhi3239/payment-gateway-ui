import React from 'react';
import { CardType } from '../types/payment';
import { CreditCard } from 'lucide-react';

interface CardPreviewProps {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cardType: CardType;
}

const CARD_BADGES: Record<CardType, string> = {
  visa: 'VISA',
  mastercard: 'MASTERCARD',
  amex: 'AMEX',
  unknown: '',
};

const CARD_GRADIENTS: Record<CardType, string> = {
  visa: 'from-blue-700 via-blue-800 to-slate-900',
  mastercard: 'from-rose-600 via-orange-600 to-amber-700',
  amex: 'from-emerald-600 via-teal-700 to-slate-900',
  unknown: 'from-slate-700 via-slate-800 to-slate-950',
};

export const CardPreview: React.FC<CardPreviewProps> = ({
  cardholderName,
  cardNumber,
  expiry,
  cardType,
}) => {
  const displayNumber = cardNumber || '•••• •••• •••• ••••';
  const displayName = cardholderName.trim() || 'CARDHOLDER NAME';
  const displayExpiry = expiry || 'MM/YY';

  return (
    <div
      className={`relative w-full max-w-sm mx-auto aspect-[1.586/1] rounded-2xl p-6 text-white shadow-xl bg-gradient-to-br ${CARD_GRADIENTS[cardType]} transition-all duration-300 flex flex-col justify-between overflow-hidden`}
      aria-label="Live credit card preview"
    >
      {/* Subtle decorative circles */}
      <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />
      <div className="absolute -bottom-12 -left-10 w-44 h-44 rounded-full bg-white/5 pointer-events-none" />

      <div className="relative flex justify-between items-center">
        <CreditCard className="w-8 h-8 text-white/80" />
        {CARD_BADGES[cardType] ? (
          <span className="text-sm font-bold tracking-widest px-2.5 py-1 rounded bg-white/20 backdrop-blur-sm">
            {CARD_BADGES[cardType]}
          </span>
        ) : (
          <span className="text-xs uppercase tracking-wider text-white/60">Card</span>
        )}
      </div>

      <div className="relative my-2">
        <p className="text-xl sm:text-2xl font-mono tracking-widest drop-shadow">
          {displayNumber}
        </p>
      </div>

      <div className="relative flex justify-between items-end">
        <div className="max-w-[70%]">
          <p className="text-[10px] uppercase tracking-wider text-white/70 mb-0.5">
            Cardholder
          </p>
          <p className="text-sm sm:text-base font-medium uppercase truncate">
            {displayName}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-wider text-white/70 mb-0.5">
            Expires
          </p>
          <p className="text-sm sm:text-base font-mono">{displayExpiry}</p>
        </div>
      </div>
    </div>
  );
};