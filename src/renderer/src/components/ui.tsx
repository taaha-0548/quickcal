import { ReactNode } from 'react';
import { Minus, X } from 'lucide-react';

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[9px] text-white/40 border border-white/10 font-mono inline-block text-center mr-1 last:mr-0 tracking-normal">
      {children}
    </kbd>
  );
}

import React from 'react';

export function Button({
  children,
  variant = 'primary',
  className = '',
  onClick,
  disabled,
  style,
}: {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  style?: React.CSSProperties;
}) {
  const base =
    'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-50';
  const variants = {
    primary: 'bg-indigo-500 text-white hover:bg-indigo-600',
    secondary: 'bg-white/10 text-white hover:bg-white/20 border border-white/5',
    ghost: 'hover:bg-white/10 text-neutral-300 hover:text-white',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${className}`}
      style={style}
    >
      {children}
    </button>
  );
}

export function Chip({
  children,
  className = '',
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-neutral-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer ${className}`}
    >
      {children}
    </div>
  );
}

export function WindowControls() {
  const handleMinimize = () => {
    if (window.quickcal?.app) {
      window.quickcal.app.minimize();
    }
  };

  const handleClose = () => {
    if (window.quickcal?.app) {
      window.quickcal.app.close();
    }
  };

  return (
    <div className="flex items-center gap-1.5 ml-4" style={{ WebkitAppRegion: 'no-drag' } as any}>
      <button
        onClick={handleMinimize}
        className="flex h-5 w-5 items-center justify-center rounded text-white/40 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        title="Minimize"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={handleClose}
        className="flex h-5 w-5 items-center justify-center rounded text-white/40 transition-colors hover:bg-red-500/20 hover:text-red-400 cursor-pointer"
        title="Close"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
