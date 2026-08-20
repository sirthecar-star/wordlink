import React from 'react';
import { Flame, Award, Zap, Star } from 'lucide-react';

interface ScoreBoardProps {
  score: number;
  streak: number;
  maxStreak: number;
  wordCount: number;
  lastScoreGain: number | null;
  highScore: number;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  score,
  streak,
  maxStreak,
  wordCount,
  lastScoreGain,
  highScore,
}) => {
  const isHotStreak = streak >= 3;
  const multiplier = (1 + Math.min(streak, 20) * 0.2).toFixed(1);

  return (
    <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
      {/* 1. CURRENT STREAK */}
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 flex flex-col justify-between transition-all relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold">
            CURRENT STREAK
          </span>
          <Flame className={`w-4 h-4 ${isHotStreak ? 'text-red-500 animate-bounce' : 'text-white/30'}`} />
        </div>

        <div className="mt-2 flex items-baseline gap-1.5">
          <span className={`text-4xl sm:text-5xl font-black tracking-tight tabular-nums ${isHotStreak ? 'text-white' : 'text-white'}`}>
            {streak}
          </span>
          <span className="text-xs uppercase tracking-widest text-white/40 font-bold">콤보</span>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] font-mono border-t border-white/5 pt-2">
          <span className="text-yellow-400 font-bold">x{multiplier} MULT</span>
          <span className="text-white/40">BEST {maxStreak}</span>
        </div>
      </div>

      {/* 2. TOTAL SCORE */}
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold">
            TOTAL SCORE
          </span>
          <Zap className="w-4 h-4 text-yellow-400" />
        </div>

        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-4xl sm:text-5xl font-black text-yellow-400 tracking-tight tabular-nums">
            {score.toLocaleString()}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] font-mono border-t border-white/5 pt-2">
          <span className="text-white/40">HIGH {highScore.toLocaleString()}</span>
          {lastScoreGain !== null && lastScoreGain > 0 && (
            <span className="text-white font-bold animate-pulse bg-white/10 px-1.5 py-0.5 rounded text-[10px]">
              +{lastScoreGain}
            </span>
          )}
        </div>
      </div>

      {/* 3. RELAY WORDS COUNT */}
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold">
            WORDS LINKED
          </span>
          <Award className="w-4 h-4 text-white/40" />
        </div>

        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-4xl sm:text-5xl font-black text-white tracking-tight tabular-nums">
            {wordCount}
          </span>
          <span className="text-xs uppercase tracking-widest text-white/40 font-bold">단어</span>
        </div>

        <div className="mt-2 text-[11px] font-mono text-white/40 border-t border-white/5 pt-2">
          10S RELAY ACTIVE
        </div>
      </div>

      {/* 4. TIER / RANK */}
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold">
            RANK TIER
          </span>
          <Star className="w-4 h-4 text-yellow-400" />
        </div>

        <div className="mt-2 font-black text-lg sm:text-xl text-white tracking-tight truncate">
          {streak >= 15
            ? '사전의 신'
            : streak >= 10
            ? '끝말잇기 달인'
            : streak >= 6
            ? '콤보 마스터'
            : streak >= 3
            ? '스피드 질주자'
            : '단어 루키'}
        </div>

        <div className="mt-2 text-[11px] font-mono text-yellow-400 font-semibold border-t border-white/5 pt-2 uppercase">
          {streak < 3 ? 'NEXT: 3 STREAK' : 'STREAK BOOST ON'}
        </div>
      </div>
    </div>
  );
};

