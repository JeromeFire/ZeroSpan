'use client';

import { useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Settings, Info } from 'lucide-react';

interface SlippageSettingsProps {
  slippage: number;
  isAuto: boolean;
  onSlippageChange: (value: number) => void;
  onAutoChange: (isAuto: boolean) => void;
}

export function SlippageSettings({
  slippage,
  isAuto,
  onSlippageChange,
  onAutoChange,
}: SlippageSettingsProps) {
  const [inputValue, setInputValue] = useState(slippage.toString());

  const handleManualChange = (value: string) => {
    setInputValue(value);
    const num = parseFloat(value);
    if (!isNaN(num) && num >= 0 && num <= 100) {
      onSlippageChange(num);
      onAutoChange(false);
    }
  };

  const handleAutoClick = () => {
    onAutoChange(true);
    onSlippageChange(0.5);
    setInputValue('0.5');
  };

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="p-2 rounded-full cursor-pointer transition-all duration-150 ease-out hover:bg-surface-input-hover active:scale-95 will-change-transform"
          style={{ backgroundColor: 'var(--color-gray-3)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--color-gray-4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--color-gray-3)';
          }}
        >
          <Settings className="w-4 h-4 text-content-muted" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          className="z-50 w-72 rounded-xl border border-surface-border bg-surface-muted p-4 shadow-xl will-change-transform"
          sideOffset={8}
          align="end"
          style={{
            animation: 'popoverIn 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
          }}
        >
          {/* 标题 */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm font-semibold text-content">滑点设置</span>
          </div>

          {/* 自动滑点提示 */}
          <div className="flex items-start gap-2 mb-4 p-3 rounded-lg" style={{ backgroundColor: 'var(--color-gray-3)' }}>
            <Info className="w-4 h-4 text-content-muted mt-0.5 flex-shrink-0" />
            <p className="text-xs text-content-muted leading-relaxed">
              We&apos;ll set the slippage automatically to minimize the failure rate.
            </p>
          </div>

          {/* 自动/手动切换 */}
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={handleAutoClick}
              className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold cursor-pointer transition-all duration-150 ${
                isAuto
                  ? 'bg-primary text-primary-foreground'
                  : 'text-content-muted hover:text-content'
              }`}
              style={!isAuto ? { backgroundColor: 'var(--color-gray-3)' } : undefined}
            >
              自动
            </button>
            <button
              type="button"
              onClick={() => onAutoChange(false)}
              className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold cursor-pointer transition-all duration-150 ${
                !isAuto
                  ? 'bg-primary text-primary-foreground'
                  : 'text-content-muted hover:text-content'
              }`}
              style={isAuto ? { backgroundColor: 'var(--color-gray-3)' } : undefined}
            >
              手动
            </button>
          </div>

          {/* 滑点输入 */}
          <div className="relative">
            <input
              type="number"
              value={inputValue}
              onChange={(e) => handleManualChange(e.target.value)}
              disabled={isAuto}
              placeholder="0.5"
              className="w-full h-10 px-3 pr-8 rounded-lg text-sm text-content bg-surface-input border border-surface-border outline-none focus:border-primary transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-content-muted">
              %
            </span>
          </div>

          {/* 最大滑点提示 */}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-content-muted">最大滑点</span>
            <span className="text-xs text-content font-medium">
              {isAuto ? '0.5%' : `${slippage}%`}
            </span>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
