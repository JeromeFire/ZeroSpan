'use client';

import { ChevronDown } from 'lucide-react';

interface TokenSelectorButtonProps {
  tokenSymbol: string;
  tokenIcon: string;
  chainName: string;
  chainIcon: string;
  onClick?: () => void;
}

export function TokenSelectorButton({
  tokenSymbol,
  tokenIcon,
  chainName,
  chainIcon,
  onClick,
}: TokenSelectorButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-2.5 rounded-full px-3 py-2 cursor-pointer transition-all duration-150 ease-out active:scale-[0.97] active:duration-75 will-change-transform"
      style={{
        backgroundColor: 'var(--color-gray-3)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--color-gray-4)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--color-gray-3)';
      }}
    >
      {/* Token + Chain 图标 */}
      <div className="relative w-8 h-8">
        <img
          src={tokenIcon}
          alt={tokenSymbol}
          className="w-8 h-8 rounded-full ring-2"
          style={{ '--tw-ring-color': 'var(--icon-ring-color)' } as React.CSSProperties}
        />
        <img
          src={chainIcon}
          alt={chainName}
          className="w-3.5 h-3.5 rounded-full absolute -bottom-0.5 -right-0.5 ring-2"
          style={{ '--tw-ring-color': 'var(--icon-ring-color)' } as React.CSSProperties}
        />
      </div>

      {/* Token 信息 */}
      <div className="text-left">
        <div className="font-medium text-content text-sm">
          {tokenSymbol}
        </div>
        <div className="text-[10px] text-content-muted">
          {chainName}
        </div>
      </div>

      {/* 下拉箭头 */}
      <ChevronDown
        className="w-3.5 h-3.5 text-content-muted transition-transform duration-150 ease-out"
      />
    </button>
  );
}
