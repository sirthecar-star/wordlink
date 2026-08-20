import React, { useRef, useEffect } from 'react';
import { getDueumAlternatives } from '../utils/dueum';
import { BookOpen, Sparkles, User, Bot, Users } from 'lucide-react';

export interface WordHistoryItem {
  id: string;
  word: string;
  speaker: 'player' | 'ai' | 'player1' | 'player2';
  meaning: string;
  timeSpent: number;
  dueumApplied?: boolean;
  scoreGained?: number;
}

interface WordRelayViewProps {
  currentWord: string;
  currentMeaning: string;
  history: WordHistoryItem[];
  gameMode: 'ai' | 'solo' | 'pvp';
  activePlayer: 'player' | 'ai' | 'player1' | 'player2';
  hintWord: string | null;
  onUseHint: () => void;
  hintsLeft: number;
}

export const WordRelayView: React.FC<WordRelayViewProps> = ({
  currentWord,
  currentMeaning,
  history,
  gameMode,
  activePlayer,
  hintWord,
  onUseHint,
  hintsLeft,
}) => {
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history.length]);

  const lastChar = currentWord ? currentWord[currentWord.length - 1] : '';
  const dueumChars = lastChar ? getDueumAlternatives(lastChar) : [];

  const getSpeakerBadge = (speaker: string) => {
    switch (speaker) {
      case 'player':
        return { label: 'YOU', color: 'bg-white text-black font-black', icon: User };
      case 'ai':
        return { label: 'AI_BOT', color: 'bg-yellow-400 text-black font-black', icon: Bot };
      case 'player1':
        return { label: '1P', color: 'bg-white text-black font-black', icon: User };
      case 'player2':
        return { label: '2P', color: 'bg-neutral-200 text-black font-black', icon: Users };
      default:
        return { label: 'SYSTEM', color: 'bg-neutral-800 text-white', icon: Sparkles };
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Current Active Word Highlight Box with Massive Typography matching Design */}
      <div className="relative overflow-hidden bg-[#050505] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl text-center flex flex-col items-center justify-center">
        {/* Uppercase Tracked Micro-Header */}
        <div className="mb-2">
          <span className="text-[11px] sm:text-[12px] tracking-[0.6em] sm:tracking-[0.8em] uppercase text-yellow-400 font-bold">
            LAST WORD ENTERED: #{history.length}
          </span>
        </div>

        {/* Massive Display Word */}
        <div className="my-2 sm:my-3">
          <h1 className="text-6xl sm:text-8xl md:text-9xl font-black leading-none tracking-tighter uppercase text-white drop-shadow-sm">
            {currentWord}
          </h1>
        </div>

        {/* Start syllable notification */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs tracking-widest uppercase font-bold text-white/50">
            NEXT SYLLABLE:
          </span>
          {dueumChars.map((char, i) => (
            <span
              key={i}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-xl text-base font-black border transition-all ${
                i === 0
                  ? 'bg-white text-black border-white shadow-md'
                  : 'bg-neutral-900 text-yellow-400 border-yellow-400/50'
              }`}
            >
              <span>{char}</span>
              {i > 0 && <span className="text-[10px] text-yellow-300 font-bold uppercase tracking-wider">(두음법칙)</span>}
            </span>
          ))}
        </div>

        {/* Word Meaning Capsule */}
        {currentMeaning && (
          <div className="mt-5 max-w-xl w-full bg-[#0a0a0a] border border-white/10 rounded-2xl p-3.5 text-left flex items-start gap-3">
            <BookOpen className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans">
              <span className="font-bold text-white uppercase">[{currentWord}]</span> {currentMeaning}
            </div>
          </div>
        )}

        {/* Hint Action Button */}
        {gameMode !== 'pvp' && (
          <div className="mt-4 flex items-center gap-2">
            <button
              onClick={onUseHint}
              disabled={hintsLeft <= 0 || activePlayer === 'ai'}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all uppercase tracking-wider ${
                hintsLeft > 0 && activePlayer !== 'ai'
                  ? 'bg-neutral-900 text-yellow-400 border-yellow-400/40 hover:bg-neutral-800 active:scale-95'
                  : 'bg-neutral-900 text-neutral-600 border-neutral-800 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>HINT 찬스 ({hintsLeft} LEFT)</span>
            </button>

            {hintWord && (
              <div className="text-xs bg-yellow-400 text-black px-3.5 py-2 rounded-xl font-black uppercase tracking-wider animate-fadeIn">
                HINT: {hintWord}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Word History Relay Trail */}
      <div className="w-full bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold">
              RELAY HISTORY
            </span>
            <span className="text-xs font-mono text-white/80 font-bold">({history.length})</span>
          </div>
          <span className="text-[10px] tracking-[0.2em] uppercase text-white/40 font-mono">CHRONOLOGICAL</span>
        </div>

        {history.length === 0 ? (
          <div className="py-6 text-center text-xs uppercase tracking-widest text-white/30 font-mono">
            NO RELAY ENTRIES YET
          </div>
        ) : (
          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
            {history.map((item, idx) => {
              const badge = getSpeakerBadge(item.speaker);
              const isLatest = idx === history.length - 1;

              return (
                <div
                  key={item.id || idx}
                  className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                    isLatest
                      ? 'bg-neutral-900 border-white/30 shadow-sm'
                      : 'bg-[#050505] border-white/5 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-mono text-white/40 shrink-0 w-6">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] tracking-wider uppercase ${badge.color}`}>
                      {badge.label}
                    </span>
                    <span className="font-bold text-sm text-white truncate tracking-tight">
                      {item.word}
                    </span>
                    {item.dueumApplied && (
                      <span className="text-[10px] font-mono bg-white/10 text-white/80 px-1.5 py-0.5 rounded shrink-0">
                        두음
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {item.scoreGained !== undefined && item.scoreGained > 0 && (
                      <span className="text-xs font-mono font-bold text-yellow-400">
                        +{item.scoreGained}
                      </span>
                    )}
                    <span className="text-[11px] text-white/40 font-mono">
                      {item.timeSpent.toFixed(1)}s
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={scrollEndRef} />
          </div>
        )}
      </div>
    </div>
  );
};

