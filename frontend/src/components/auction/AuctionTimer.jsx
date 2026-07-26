import { useEffect, useState } from 'react';
import clsx from 'clsx';

/** Restarts automatically whenever `resetKey` changes (e.g. a new bid was placed). */
const AuctionTimer = ({ seconds = 30, resetKey }) => {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    setRemaining(seconds);
  }, [seconds, resetKey]);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const pct = (remaining / seconds) * 100;
  const urgent = remaining <= 5;

  return (
    <div className="flex items-center gap-2">
      <div className="relative h-10 w-10">
        <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90">
          <circle cx="18" cy="18" r="16" fill="none" stroke="#E9E3FD" strokeWidth="3" />
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            stroke={urgent ? '#F472B6' : '#7C6AE6'}
            strokeWidth="3"
            strokeDasharray={100}
            strokeDashoffset={100 - pct}
            pathLength={100}
            className="transition-all duration-1000"
          />
        </svg>
        <span
          className={clsx(
            'absolute inset-0 flex items-center justify-center font-mono text-xs font-bold',
            urgent ? 'text-pink-500' : 'text-ink'
          )}
        >
          {remaining}
        </span>
      </div>
      <span className="text-xs font-medium text-ink-faint">seconds left</span>
    </div>
  );
};

export default AuctionTimer;
