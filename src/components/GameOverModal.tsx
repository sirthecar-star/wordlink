import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Home, Sparkles, Clock, Flame, Award, BookOpen } from 'lucide-react';
import { WordHistoryItem } from './WordRelayView';

interface GameOverModalProps {
  isOpen: boolean;
  reason: 'timeout' | 'giveup' | 'noword' | 'wrong' | 'win';
  finalScore: number;
  maxStreak: number;
  wordCount: number;
  isNewHighScore: boolean;
  history: WordHistoryItem[];
  onRestart: () => void;
  onGoHome: () => void;
  winnerName?: string;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  reason,
  finalScore,
  maxStreak,
  wordCount,
  isNewHighScore,
  history,
  onRestart,
  onGoHome,
  winnerName,
}) => {
  useEffect(() => {
    if (isOpen && (isNewHighScore || maxStreak >= 5)) {
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // ignore
      }
    }
  }, [isOpen, isNewHighScore, maxStreak]);

  if (!isOpen) return null;

  const getReasonText = () => {
    switch (reason) {
      case 'timeout':
        return '10.00초 시간 초과! 제한시간 내에 단어를 잇지 못했습니다.';
      case 'noword':
        return '더 이상 이어갈 수 있는 사전에 등록된 단어가 없습니다!';
      case 'wrong':
        return '단어 규칙 위반 또는 잘못된 단어 입력!';
      case 'win':
        return `${winnerName || '승자'}의 완벽한 승리!`;
      default:
        return '게임이 종료되었습니다.';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg bg-[#050505] border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6 animate-scaleUp">
        {/* Header */}
        <div className="text-center">
          <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold block mb-1">
            SESSION RESULT
          </span>

          {isNewHighScore && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-400 text-black text-xs font-black uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>NEW PERSONAL HIGH SCORE</span>
            </div>
          )}

          <h2 className="text-4xl sm:text-5xl font-black text-white uppercase tracking-tight">
            GAME OVER
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-2">
            {getReasonText()}
          </p>
        </div>

        {/* Stats Grid with Giant Numbers */}
        <div className="grid grid-cols-3 gap-2.5 bg-[#0a0a0a] border border-white/10 p-4 rounded-2xl">
          <div className="flex flex-col items-center text-center">
            <span className="text-[10px] tracking-[0.2em] uppercase text-white/40 font-bold">TOTAL SCORE</span>
            <span className="text-2xl sm:text-3xl font-black text-yellow-400 mt-1 font-mono">
              {finalScore.toLocaleString()}
            </span>
          </div>

          <div className="flex flex-col items-center text-center border-x border-white/10">
            <span className="text-[10px] tracking-[0.2em] uppercase text-white/40 font-bold">MAX STREAK</span>
            <span className="text-2xl sm:text-3xl font-black text-white mt-1 font-mono">
              {maxStreak}
            </span>
          </div>

          <div className="flex flex-col items-center text-center">
            <span className="text-[10px] tracking-[0.2em] uppercase text-white/40 font-bold">WORDS</span>
            <span className="text-2xl sm:text-3xl font-black text-white mt-1 font-mono">
              {wordCount}
            </span>
          </div>
        </div>

        {/* Played Words Summary */}
        {history.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-bold text-white/50 uppercase tracking-widest font-mono">
              <span>RELAY WORDS LOG</span>
              <span>{history.length} WORDS</span>
            </div>
            <div className="max-h-36 overflow-y-auto bg-[#0a0a0a] border border-white/10 rounded-2xl p-3 flex flex-wrap gap-1.5 custom-scrollbar">
              {history.map((h, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 text-xs bg-neutral-900 text-white px-2.5 py-1 rounded-xl border border-white/10"
                  title={h.meaning}
                >
                  <span className="text-white/40 text-[10px] font-mono">#{i + 1}</span>
                  <span className="font-bold">{h.word}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="flex-1 bg-neutral-900 hover:bg-neutral-800 text-white font-bold py-3.5 px-4 rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 border border-white/10"
          >
            <Home className="w-4 h-4" />
            <span>MODE SELECT</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="flex-1 bg-white hover:bg-neutral-200 text-black font-black py-3.5 px-4 rounded-2xl text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-xl"
          >
            <RotateCcw className="w-4 h-4" />
            <span>PLAY AGAIN</span>
          </button>
        </div>
      </div>
    </div>
  );
};

