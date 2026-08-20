import React from 'react';

interface TimerGaugeProps {
  timeLeft: number; // 0.0 ~ 10.0 / 15.0 seconds
  maxTime?: number; // 10 or 15
  isActive: boolean;
  currentPlayerName?: string;
  isUrgent?: boolean;
}

export const TimerGauge: React.FC<TimerGaugeProps> = ({
  timeLeft,
  maxTime = 10,
  isActive,
  currentPlayerName = '당신',
}) => {
  const percentage = Math.max(0, Math.min(100, (timeLeft / maxTime) * 100));
  const isCritical = timeLeft <= 3.0 && isActive;

  return (
    <div className="w-full bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold">
            TURN ACTIVE • {maxTime.toFixed(1)}S LIMIT
          </span>
          <span className="text-base sm:text-lg font-black text-white uppercase tracking-tight">
            {currentPlayerName}의 턴
          </span>
        </div>

        {/* Big Mono Digit Readout matching design */}
        <div className="flex items-baseline gap-2 self-end sm:self-auto">
          <span
            className={`text-4xl sm:text-5xl font-mono font-bold tracking-tight tabular-nums transition-colors ${
              isCritical
                ? 'text-red-500 animate-pulse'
                : timeLeft <= 5.5
                ? 'text-yellow-400'
                : 'text-white'
            }`}
          >
            {isActive
              ? (timeLeft < 10 ? `0${timeLeft.toFixed(2)}` : timeLeft.toFixed(2))
              : (maxTime < 10 ? `0${maxTime.toFixed(2)}` : maxTime.toFixed(2))}
          </span>
          <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-white/40 font-mono">
            SEC LEFT
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2.5 bg-neutral-900 rounded-full relative overflow-hidden border border-white/5">
        <div
          className={`absolute top-0 left-0 h-full rounded-full transition-all duration-100 ease-linear ${
            isCritical
              ? 'bg-red-600 shadow-lg shadow-red-600/50'
              : timeLeft <= 5.5
              ? 'bg-yellow-400'
              : 'bg-white'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex justify-between items-center text-[10px] font-mono text-white/40 uppercase tracking-widest px-0.5">
        <span>00.00S</span>
        <span className={isCritical ? 'text-red-400 font-bold animate-pulse' : 'text-white/40'}>
          {isCritical ? '⚠️ TIME CRITICAL' : `${maxTime.toFixed(0)} SECONDS TURN LIMIT`}
        </span>
        <span>{maxTime < 10 ? `0${maxTime.toFixed(2)}` : maxTime.toFixed(2)}S</span>
      </div>
    </div>
  );
};
