import React from 'react';
import { X, Trophy, Flame, Trash2, Star } from 'lucide-react';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  highScore: number;
  bestStreak: number;
  totalGames: number;
  totalWords: number;
  onResetStats: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  highScore,
  bestStreak,
  totalGames,
  totalWords,
  onResetStats,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md bg-[#050505] border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex flex-col">
            <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold">
              LIFETIME METRICS
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
              PLAYER STATISTICS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Highlight Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 flex flex-col">
            <span className="text-[10px] tracking-[0.2em] uppercase text-white/40 font-bold">HIGH SCORE</span>
            <span className="text-3xl font-black text-yellow-400 mt-1 font-mono">
              {highScore.toLocaleString()}
            </span>
            <span className="text-[10px] text-white/40 mt-1 font-mono">POINTS</span>
          </div>

          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 flex flex-col">
            <span className="text-[10px] tracking-[0.2em] uppercase text-white/40 font-bold">MAX STREAK</span>
            <span className="text-3xl font-black text-white mt-1 font-mono">
              {bestStreak}
            </span>
            <span className="text-[10px] text-white/40 mt-1 font-mono">COMBO</span>
          </div>
        </div>

        {/* Sub stats */}
        <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 space-y-2.5 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="text-white/40 uppercase">GAMES PLAYED</span>
            <span className="font-bold text-white">{totalGames} G</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/5 pt-2">
            <span className="text-white/40 uppercase">WORDS LINKED</span>
            <span className="font-bold text-white">{totalWords} W</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/5 pt-2">
            <span className="text-white/40 uppercase">AVERAGE RELAY</span>
            <span className="font-bold text-yellow-400">
              {totalGames > 0 ? (totalWords / totalGames).toFixed(1) : 0} W/G
            </span>
          </div>
        </div>

        {/* Milestones */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
            ACHIEVEMENTS
          </span>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className={`p-2.5 rounded-xl border ${bestStreak >= 5 ? 'bg-neutral-900 border-white/40 text-yellow-400 font-bold' : 'bg-[#0a0a0a] border-white/5 text-white/20'}`}>
              <Star className="w-4 h-4 mx-auto mb-1" />
              <span className="text-[11px] uppercase tracking-tight">5 COMBO</span>
            </div>
            <div className={`p-2.5 rounded-xl border ${bestStreak >= 10 ? 'bg-neutral-900 border-white/40 text-yellow-400 font-bold' : 'bg-[#0a0a0a] border-white/5 text-white/20'}`}>
              <Flame className="w-4 h-4 mx-auto mb-1" />
              <span className="text-[11px] uppercase tracking-tight">10 COMBO</span>
            </div>
            <div className={`p-2.5 rounded-xl border ${highScore >= 1000 ? 'bg-neutral-900 border-white/40 text-yellow-400 font-bold' : 'bg-[#0a0a0a] border-white/5 text-white/20'}`}>
              <Trophy className="w-4 h-4 mx-auto mb-1" />
              <span className="text-[11px] uppercase tracking-tight">1K CLUB</span>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('모든 통계 기록을 초기화하시겠습니까?')) {
                onResetStats();
              }
            }}
            className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-400 p-2 uppercase font-bold tracking-wider transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>RESET</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-white hover:bg-neutral-200 text-black font-black py-2.5 px-6 rounded-2xl text-xs uppercase tracking-widest transition-all"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};

