'use client';

import { Zap } from 'lucide-react';
import { ConnectButton } from '@/components/wallet/ConnectButton';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export function Header() {
  return (
    <header className="sticky top-0 z-40  bg-surface/60 backdrop-blur-2xl">
      <div className="mx-auto flex h-16  items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Zap className="h-6 w-6 text-primary" />
            <div className="absolute inset-0 blur-md bg-primary/30" />
          </div>
          <span className="text-xl font-bold font-[family-name:var(--font-display)] bg-gradient-to-r from-primary to-indigo-400 bg-clip-text text-transparent">
            ZeroSpan
          </span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <ConnectButton />
        </div>
      </div>
    </header>
  );
}
