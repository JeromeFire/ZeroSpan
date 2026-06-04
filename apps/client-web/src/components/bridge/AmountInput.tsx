'use client';

import { Input } from '@/components/ui';
import { cn } from '@/lib/utils';

interface AmountInputProps {
  value: string;
  onChange: (value: string) => void;
  balance?: string;
  symbol?: string;
  disabled?: boolean;
  className?: string;
}

export function AmountInput({ value, onChange, balance, symbol, disabled, className }: AmountInputProps) {
  const handleMax = () => {
    if (balance) {
      onChange(balance);
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">金额</label>
        {balance && (
          <span className="text-xs text-gray-500">
            余额: {balance} {symbol}
          </span>
        )}
      </div>
      <div className="relative">
        <Input
          type="number"
          placeholder="0.0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="pr-16"
          step="any"
          min="0"
        />
        {balance && (
          <button
            type="button"
            onClick={handleMax}
            disabled={disabled}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-300"
          >
            MAX
          </button>
        )}
      </div>
    </div>
  );
}
