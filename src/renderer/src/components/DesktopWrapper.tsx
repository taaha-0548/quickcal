import { ReactNode } from 'react';

export function DesktopWrapper({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-transparent text-[#E0E0E0] font-sans select-none">
      {children}
    </div>
  );
}
