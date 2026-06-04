'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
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
  price?: number;
}

interface TokenSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chains: Chain[];
  tokens: Token[];
  selectedChainId?: number;
  selectedTokenAddress?: string;
  onChainSelect: (chainId: number) => void;
  onTokenSelect: (token: Token) => void;
}

// All Chains 图标组件
function AllChainsIcon() {
  return (
    <div className="w-6 h-6 grid grid-cols-2 grid-rows-2 gap-[1px]">
      <img src="https://cdn.fireflylabs.app/public/chain/base.png" alt="Base" className="w-[11px] h-[11px] rounded-[2px]" />
      <img src="https://cdn.fireflylabs.app/public/chain/optimism.png" alt="OP" className="w-[11px] h-[11px] rounded-[2px]" />
      <img src="https://cdn.fireflylabs.app/public/chain/solana.png" alt="Solana" className="w-[11px] h-[11px] rounded-[2px]" />
      <img src="https://cdn.fireflylabs.app/public/chain/bitcoin.png" alt="BTC" className="w-[11px] h-[11px] rounded-[2px]" />
    </div>
  );
}

export function TokenSelectorDialog({
  open,
  onOpenChange,
  chains,
  tokens,
  selectedChainId,
  selectedTokenAddress,
  onChainSelect,
  onTokenSelect,
}: TokenSelectorDialogProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // 过滤 Token 列表
  const filteredTokens = tokens.filter((token) => {
    const matchesChain = selectedChainId === 0 || token.chainId === selectedChainId;
    const matchesSearch =
      searchQuery === '' ||
      token.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      token.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      token.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesChain && matchesSearch;
  });

  // 格式化地址
  const formatAddress = (address: string) => {
    if (address.length < 10) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // 获取 chain 图标
  const getChainIcon = (chainId: number) => {
    const chain = chains.find((c) => c.id === chainId);
    return chain?.icon || '';
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 bg-black/60 z-50"
          style={{
            animation: open ? 'dialogOverlayIn 150ms ease-out forwards' : 'dialogOverlayOut 150ms ease-out forwards',
          }}
        />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 rounded-2xl bg-surface-muted shadow-2xl overflow-hidden will-change-transform"
          style={{
            width: '660px',
            height: '600px',
            animation: open ? 'dialogContentIn 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards' : 'dialogContentOut 200ms cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
          }}
        >
          {/* 标题栏 */}
          <div className="flex items-center justify-between px-5 py-4">
            <Dialog.Title className="text-base font-semibold text-content font-[family-name:var(--font-display)]">
              选择 Token
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                className="p-1.5 rounded-full cursor-pointer hover:bg-surface-input transition-colors duration-150"
              >
                <X className="w-4 h-4 text-content-muted" />
              </button>
            </Dialog.Close>
          </div>

          {/* 内容区域 */}
          <div className="flex h-[calc(100%-65px)] px-3 pb-3 gap-2">
            {/* 左侧：链条区域 - 40% 宽度 */}
            <div className="w-[40%] flex-shrink-0 rounded-xl flex flex-col p-3" style={{ backgroundColor: 'var(--color-gray-2)' }}>
              {/* All Chains - 固定不滚动 */}
              <button
                type="button"
                onClick={() => onChainSelect(0)}
                className={`w-full flex items-center gap-2.5 px-2.5 h-10 rounded-lg cursor-pointer transition-all duration-200 ease-out flex-shrink-0 ${
                  selectedChainId === 0
                    ? 'bg-gray-4'
                    : 'hover:bg-gray-3'
                }`}
              >
                <AllChainsIcon />
                <span className={`text-sm font-medium transition-colors duration-200 ${selectedChainId === 0 ? 'text-content' : 'text-content-muted'}`}>
                  All Chains
                </span>
              </button>

              {/* 链条列表 - 可滚动 */}
              <div className="flex-1 overflow-y-auto mt-1 custom-scrollbar">
                {chains.map((chain) => (
                  <button
                    key={chain.id}
                    type="button"
                    onClick={() => onChainSelect(chain.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 h-10 rounded-lg cursor-pointer transition-all duration-200 ease-out ${
                      selectedChainId === chain.id
                        ? 'bg-gray-4'
                        : 'hover:bg-gray-3'
                    }`}
                  >
                    <img src={chain.icon} alt={chain.name} className="w-6 h-6 rounded-full flex-shrink-0" />
                    <span className={`text-sm font-medium truncate transition-colors duration-200 ${selectedChainId === chain.id ? 'text-content' : 'text-content-muted'}`}>
                      {chain.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 右侧：搜索 + Token 列表 */}
            <div className="flex-1 flex flex-col min-w-0">
              {/* 搜索框 */}
              <div className="px-1 py-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
                  <input
                    type="text"
                    placeholder="搜索 Token 名称或地址..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 rounded-xl text-sm text-content border border-surface-border outline-none focus:border-primary transition-all duration-200 placeholder:text-content-muted/50"
                    style={{ backgroundColor: 'var(--color-gray-3)' }}
                  />
                </div>
              </div>

              {/* Token 列表 */}
              <div className="flex-1 overflow-y-auto px-1 custom-scrollbar">
                {filteredTokens.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <span className="text-sm text-content-muted">未找到 Token</span>
                  </div>
                ) : (
                  filteredTokens.map((token) => {
                    const isSelected = selectedTokenAddress === token.address;
                    return (
                      <button
                        key={token.address}
                        type="button"
                        onClick={() => {
                          onTokenSelect(token);
                          onOpenChange(false);
                          setSearchQuery('');
                        }}
                        className={`w-full flex items-center gap-3 px-3 h-14 rounded-lg cursor-pointer transition-all duration-200 ease-out ${
                          isSelected
                            ? 'bg-gray-4'
                            : 'hover:bg-gray-3'
                        }`}
                      >
                        {/* Token + Chain 图标 */}
                        <div className="relative w-8 h-8 flex-shrink-0">
                          <img src={token.icon} alt={token.symbol} className="w-8 h-8 rounded-full" />
                          <img
                            src={getChainIcon(token.chainId)}
                            alt=""
                            className="w-3.5 h-3.5 rounded-full absolute -bottom-0.5 -right-0.5 ring-2"
                            style={{ '--tw-ring-color': 'var(--icon-ring-color)' } as React.CSSProperties}
                          />
                        </div>

                        {/* Token 信息 */}
                        <div className="flex-1 text-left min-w-0">
                          <div className="text-sm font-medium text-content">{token.symbol}</div>
                          <div className="text-[11px] text-content-muted truncate">{formatAddress(token.address)}</div>
                        </div>

                        {/* 价格 */}
                        {token.price !== undefined && (
                          <div className="text-sm text-content-muted flex-shrink-0">
                            ${token.price.toLocaleString()}
                          </div>
                        )}

                        {/* 选中状态 */}
                        {isSelected && (
                          <Check className="w-4 h-4 text-primary flex-shrink-0" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
