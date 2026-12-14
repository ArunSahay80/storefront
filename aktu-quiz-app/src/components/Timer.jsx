import React, { useEffect, useRef } from 'react';
import { Clock } from 'lucide-react';

export default function Timer({
  secondsRemaining,
  totalSeconds = 60,
  isPaused = false,
  onTick,
  onExpire
}) {
  const expiredRef = useRef(false);

  useEffect(() => {
    if (secondsRemaining > 0) {
      expiredRef.current = false;
    }
  }, [secondsRemaining]);

  useEffect(() => {
    if (isPaused) return undefined;

    if (secondsRemaining <= 0) {
      if (!expiredRef.current) {
        expiredRef.current = true;
        onExpire?.();
      }
      return undefined;
    }

    const timerId = setTimeout(() => {
      onTick?.();
    }, 1000);

    return () => clearTimeout(timerId);
  }, [secondsRemaining, isPaused, onTick, onExpire]);

  const isCritical = secondsRemaining <= 10;
  const isWarning = secondsRemaining > 10 && secondsRemaining <= 20;
  const pct = Math.max(0, Math.min(100, (secondsRemaining / totalSeconds) * 100));

  const badgeStyle = isCritical
    ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
    : isWarning
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-indigo-50 text-indigo-700 border-indigo-200';

  const barColor = isCritical
    ? 'bg-rose-500'
    : isWarning
      ? 'bg-amber-500'
      : 'bg-indigo-600';

  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const formatted = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div
        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-semibold tabular-nums transition-colors ${badgeStyle}`}
      >
        <Clock className="h-4 w-4" />
        <span>{formatted}</span>
      </div>
      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
