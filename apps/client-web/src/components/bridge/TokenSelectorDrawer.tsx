'use client';

import { useState } from 'react';
import { Drawer } from 'vaul';
import { Search, X, Check } from 'lucide-react';

interface Chain {
  id: number;
  name: string;
  icon: string;
}

interface Token {
  address: string;
  symbol: string;
  name: string;
  icon: string;
  chainId: number;
}

interface TokenSelectorDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chains: Chain[];
  tokens: Token[];
  selectedChainId?: number;
  selectedTokenAddress?: string;
  onChainSelect: (chainId: number) => void;
  onTokenSelect: (token: Token) => void;
}

export function TokenSelectorDrawer({
  open,
  onOpenChange,
  chains,
  tokens,
  selectedChainId,
  selectedTokenAddress,
  onChainSelect,
  onTokenSelect,
}: TokenSelectorDrawerProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // 过滤 Token 列表
  const filteredTokens = tokens.filter(
    (token) =>
      token.chainId === selectedChainId &&
      (token.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        token.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-50" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 mt-24 flex h-[80vh] flex-col rounded-t-2xl bg-surface-muted border-t border-surface-border">
          {/* 顶部拖拽手柄 */}
          <div className="flex justify-center p-3">
            <div className="w-10 h-1 rounded-full bg-surface-border" />
          </div>

          {/* 标题栏 */}
          <div className="flex items-center justify-between px-4 pb-3">
            <Drawer.Title className="text-base font-semibold text-content font-[family-name:var(--font-display)]">
              选择 Token
            </Drawer.Title>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="p-1.5 rounded-full cursor-pointer hover:bg-surface-input transition-colors duration-150"
            >
              <X className="w-4 h-4 text-content-muted" />
            </button>
          </div>

          {/* 内容区域 */}
          <div className="flex flex-1 overflow-hidden">
            {/* 左侧：链条列表 (30%) */}
            <div className="w-[30%] border-r border-surface-border overflow-y-auto">
              {chains.map((chain) => (
                <button
                  key={chain.id}
                  type="button"
                  onClick={() => onChainSelect(chain.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-3 cursor-pointer transition-all duration-150 ${
                    selectedChainId === chain.id
                      ? 'bg-primary/10 border-l-2 border-primary'
                      : 'hover:bg-surface-input border-l-2 border-transparent'
                  }`}
                >
                  <img
                    src={chain.icon}
                    alt={chain.name}
                    className="w-6 h-6 rounded-full"
                  />
                  <span
                    className={`text-xs font-medium truncate ${
                      selectedChainId === chain.id ? 'text-primary' : 'text-content'
                    }`}
                  >
                    {chain.name}
                  </span>
                </button>
              ))}
            </div>

            {/* 右侧：搜索 + Token 列表 (70%) */}
            <div className="w-[70%] flex flex-col">
              {/* 搜索框 */}
              <div className="px-3 py-2 border-b border-surface-border">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
                  <input
                    type="text"
                    placeholder="搜索 Token..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-8 pl-8 pr-3 rounded-lg text-xs text-content bg-surface-input border border-surface-border outline-none focus:border-primary transition-colors duration-150"
                  />
                </div>
              </div>

              {/* Token 列表 */}
              <div className="flex-1 overflow-y-auto">
                {filteredTokens.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <span className="text-xs text-content-muted">未找到 Token</span>
                  </div>
                ) : (
                  filteredTokens.map((token) => (
                    <button
                      key={token.address}
                      type="button"
                      onClick={() => {
                        onTokenSelect(token);
                        onOpenChange(false);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-3 cursor-pointer hover:bg-surface-input transition-colors duration-150"
                    >
                      <img
                        src={token.icon}
                        alt={token.symbol}
                        className="w-8 h-8 rounded-full"
                      />
                      <div className="flex-1 text-left">
                        <div className="text-sm font-medium text-content">
                          {token.symbol}
                        </div>
                        <div className="text-[10px] text-content-muted">
                          {token.name}
                        </div>
                      </div>
                      {selectedTokenAddress === token.address && (
                        <Check className="w-4 h-4 text-primary" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
