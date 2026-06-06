import { useEffect } from 'react';

export function Splash({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2200); // 2.2 seconds splash for full animation appreciation

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full rounded-2xl border border-white/10 bg-zinc-950/95 backdrop-blur-3xl p-8 text-center select-none overflow-hidden animate-in fade-in zoom-in-95 duration-300 relative" style={{ WebkitAppRegion: 'drag' } as any}>
      {/* Scope style block for complex 3D keyframes */}
      <style>{`
        .calendar-container {
          perspective: 1000px;
          width: 85px;
          height: 85px;
          margin-bottom: 28px;
        }

        .calendar-card {
          width: 100%;
          height: 100%;
          position: relative;
          transform-style: preserve-3d;
          background: #1e1b4b; /* dark indigo base */
          border-radius: 14px;
          border: 1px border-white/10;
        }

        /* Red/indigo binder bar at the top of the calendar */
        .calendar-binder {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 22px;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border-top-left-radius: 12px;
          border-top-right-radius: 12px;
          display: flex;
          justify-content: space-around;
          align-items: center;
          padding: 0 14px;
          z-index: 10;
        }

        .binder-ring {
          width: 6px;
          height: 10px;
          background: #312e81;
          border-radius: 3px;
          transform: translateY(-4px);
        }

        /* Calendar Pages */
        .calendar-page {
          position: absolute;
          top: 22px;
          left: 0;
          right: 0;
          bottom: 0;
          background: #09090b; /* zinc-950 */
          border-bottom-left-radius: 12px;
          border-bottom-right-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: monospace;
          font-weight: bold;
          font-size: 32px;
          color: #e4e4e7;
          backface-visibility: hidden;
        }

        /* The back page (underneath) */
        .calendar-page-back {
          z-index: 1;
        }

        /* The front page (flipping) */
        .calendar-page-front {
          z-index: 2;
          transform-origin: top;
          animation: flip-sheet 1.8s cubic-bezier(0.45, 0, 0.55, 1) forwards;
        }

        @keyframes flip-sheet {
          0% {
            transform: rotateX(0deg);
          }
          25% {
            transform: rotateX(0deg);
          }
          80% {
            transform: rotateX(-120deg);
            background: #18181b;
          }
          100% {
            transform: rotateX(-180deg);
            background: #27272a;
            opacity: 0;
          }
        }

        /* Title text centering/sliding animation */
        .splash-title {
          font-family: inherit;
          font-size: 34px;
          font-weight: 200;
          letter-spacing: -0.05em;
          color: #ffffff;
          opacity: 0;
          transform: translateY(20px);
          animation: slide-up-text 1.6s cubic-bezier(0.25, 1, 0.5, 1) forwards;
          animation-delay: 0.2s;
        }

        .splash-subtitle {
          font-size: 10px;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.4);
          opacity: 0;
          transform: translateY(10px);
          animation: fade-in-text 1.2s ease-out forwards;
          animation-delay: 1s;
        }

        @keyframes slide-up-text {
          0% {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes fade-in-text {
          0% {
            opacity: 0;
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      {/* Decorative Glow background */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl opacity-10 blur-xl pointer-events-none" />

      {/* Animated 3D flipping calendar */}
      <div className="calendar-container">
        <div className="calendar-card">
          <div className="calendar-binder">
            <div className="binder-ring" />
            <div className="binder-ring" />
            <div className="binder-ring" />
          </div>
          {/* Back sheet shows the new date (e.g. 07) */}
          <div className="calendar-page calendar-page-back">
            <span className="text-indigo-400">07</span>
          </div>
          {/* Front sheet flips down to reveal the back sheet (starts at 06) */}
          <div className="calendar-page calendar-page-front">
            <span>06</span>
          </div>
        </div>
      </div>

      {/* Centered animated Typography */}
      <h1 className="splash-title mb-1">
        Quick<span className="font-bold text-indigo-400">Cal</span>
      </h1>
      <p className="splash-subtitle font-medium">
        Keyboard-First Calendar Utility
      </p>
    </div>
  );
}
