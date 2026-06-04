'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="rounded-lg p-2 transition-colors hover:bg-surface-muted"
      aria-label="切换主题"
    >
      {resolvedTheme === 'light' ? (
        <Moon className="h-5 w-5 text-content" />
      ) : (
        <Sun className="h-5 w-5 text-content" />
      )}
    </button>
  );
}
