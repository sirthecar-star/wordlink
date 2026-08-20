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
  timeLimit: number;
  lastWord?: string;
  targetChar?: string;
  suggestedWords?: string[];
  onRestart: () => void;
  onGoHome: () => void;
  winnerName?: string;
  activePlayerName?: string;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  reason,
  finalScore,
  maxStreak,
  wordCount,
  isNewHighScore,
  history,
  timeLimit,
  lastWord,
  targetChar,
  suggestedWords = [],
  onRestart,
  onGoHome,
  winnerName,
  activePlayerName,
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

  const getReasonDetails = () => {
    switch (reason) {
      case 'timeout':
        return {
          badge: '⏱️ TIME OUT',
          title: `${timeLimit}초 제한시간 초과`,
          description: targetChar && lastWord
            ? `'${lastWord}'의 끝 글자인 '${targetChar}'(으)로 시작하는 단어를 ${timeLimit}초 내에 입력하지 못했습니다.`
            : `제한 시간 ${timeLimit}초 내에 단어를 완성하지 못했습니다.`,
          subNotice: activePlayerName ? `${activePlayerName}의 시간 초과로 패배하였습니다.` : undefined,
        };
      case 'noword':
        return {
          badge: '🚫 NO WORDS LEFT',
          title: '이어갈 수 있는 단어 고갈',
          description: targetChar
            ? `'${targetChar}'(으)로 시작하는 미사용 단어가 사전에 더 이상 남아있지 않아 게임이 종료되었습니다.`
            : '더 이상 사전에 등록된 남은 단어가 없습니다.',
          subNotice: '막다른 글자에 도달했습니다! 새로운 판에서 다른 단어 조합을 시도해보세요.',
        };
      case 'wrong':
        return {
          badge: '❌ RULE VIOLATION',
          title: '단어 규칙 오류',
          description: '규칙에 맞지 않거나 사용할 수 없는 단어가 입력되었습니다.',
          subNotice: '2글자 이상의 사전 등록 명사이자 두음법칙에 맞는 단어여야 합니다.',
        };
      case 'win':
        return {
          badge: '👑 VICTORY',
          title: `${winnerName || '플레이어'} 완벽한 승리!`,
          description: targetChar
            ? `상대방이 '${targetChar}'(으)로 시작하는 단어를 제한시간 내에 찾지 못해 승리했습니다!`
            : '상대방을 완벽히 제압하고 승리를 거두었습니다!',
          subNotice: '멋진 실력입니다! 계속해서 새로운 콤보 기록을 세워보세요.',
        };
      default:
        return {
          badge: 'SESSION END',
          title: '게임 종료',
          description: '게임 세션이 종료되었습니다.',
          subNotice: undefined,
        };
    }
  };

  const reasonInfo = getReasonDetails();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg bg-[#050505] border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-5 animate-scaleUp max-h-[95vh] overflow-y-auto custom-scrollbar">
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

          <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tight">
            {reason === 'win' ? 'VICTORY' : 'GAME OVER'}
          </h2>
        </div>

        {/* Detailed Reason Explanation Box */}
        <div className={`p-4 rounded-2xl border text-left flex flex-col gap-2 ${
          reason === 'win'
            ? 'bg-yellow-950/30 border-yellow-500/40 text-yellow-100'
            : 'bg-red-950/30 border-red-500/40 text-neutral-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-mono font-black uppercase tracking-widest px-2 py-0.5 rounded ${
              reason === 'win' ? 'bg-yellow-400 text-black' : 'bg-red-600 text-white'
            }`}>
              {reasonInfo.badge}
            </span>
            <span className="text-xs font-bold text-white/70">
              종료 사유
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
            {reasonInfo.title}
          </h3>

          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            {reasonInfo.description}
          </p>

          {reasonInfo.subNotice && (
            <p className="text-[11px] text-white/50 border-t border-white/10 pt-1.5 font-mono">
              💡 {reasonInfo.subNotice}
            </p>
          )}

          {/* Suggested Words to Learn from (복기 추천 단어) */}
          {reason !== 'win' && suggestedWords.length > 0 && (
            <div className="mt-1 bg-black/40 border border-white/10 p-2.5 rounded-xl flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-yellow-400 tracking-wider uppercase">
                💡 이을 수 있었던 추천 단어:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {suggestedWords.map((sw, i) => (
                  <span
                    key={i}
                    className="text-xs font-bold bg-neutral-900 text-white px-2 py-0.5 rounded-lg border border-white/10"
                  >
                    {sw}
                  </span>
                ))}
              </div>
            </div>
          )}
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
            <div className="max-h-28 overflow-y-auto bg-[#0a0a0a] border border-white/10 rounded-2xl p-3 flex flex-wrap gap-1.5 custom-scrollbar">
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

