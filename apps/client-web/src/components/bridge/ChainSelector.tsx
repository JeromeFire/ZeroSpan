'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui';
import { cn } from '@/lib/utils';

interface ChainOption {
  id: number;
  name: string;
  icon: string;
}

interface ChainSelectorProps {
  label: string;
  value?: number;
  onChange: (chainId: number) => void;
  options: ChainOption[];
  disabled?: boolean;
  className?: string;
}

export function ChainSelector({ label, value, onChange, options, disabled, className }: ChainSelectorProps) {
  const selected = options.find((c) => c.id === value);

  return (
    <div className={cn('space-y-2', className)}>
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
      <Select value={value?.toString()} onValueChange={(v) => onChange(Number(v))} disabled={disabled}>
        <SelectTrigger>
          <SelectValue placeholder="选择链">
            {selected && (
              <div className="flex items-center gap-2">
                <img src={selected.icon} alt={selected.name} className="h-5 w-5 rounded-full" />
                <span>{selected.name}</span>
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((chain) => (
            <SelectItem key={chain.id} value={chain.id.toString()}>
              <div className="flex items-center gap-2">
                <img src={chain.icon} alt={chain.name} className="h-5 w-5 rounded-full" />
                <span>{chain.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
