'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { Token } from '@/types/token';

interface TokenSelectorProps {
  label: string;
  value?: string;
  onChange: (address: string) => void;
  tokens: Token[];
  disabled?: boolean;
  className?: string;
}

export function TokenSelector({ label, value, onChange, tokens, disabled, className }: TokenSelectorProps) {
  const selected = tokens.find((t) => t.address === value);
  return (
    <div className={cn('space-y-2', className)}>
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger>
          <SelectValue placeholder="选择 Token">
            {selected && (
              <div className="flex items-center gap-2">
                <img src={selected.icon} alt={selected.symbol} className="h-5 w-5 rounded-full" />
                <span>{selected.symbol}</span>
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {tokens.map((token) => (
            <SelectItem key={token.address} value={token.address}>
              <div className="flex items-center gap-2">
                <img src={token.icon} alt={token.symbol} className="h-5 w-5 rounded-full" />
                <span>{token.symbol}</span>
                <span className="text-xs text-gray-400">{token.chainName}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
