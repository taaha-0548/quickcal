import { ReactNode } from 'react';

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[9px] text-white/40 border border-white/10 font-mono inline-block text-center mr-1 last:mr-0 text-transform-none normal-case tracking-normal">
      {children}
    </kbd>
  );
}

export function Button({ 
  children, 
  variant = 'primary', 
  className = '', 
  onClick 
}: { 
  children: ReactNode; 
  variant?: 'primary' | 'secondary' | 'ghost'; 
  className?: string;
  onClick?: () => void;
}) {
  const base = "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-50";
  const variants = {
    primary: "bg-indigo-500 text-white hover:bg-indigo-600 shadow-sm shadow-indigo-500/20",
    secondary: "bg-white/10 text-white hover:bg-white/20 border border-white/5",
    ghost: "hover:bg-white/10 text-neutral-300 hover:text-white"
  };

  return (
    <button onClick={onClick} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}

export function Chip({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-neutral-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer ${className}`}>
      {children}
    </div>
  );
}
