import React from 'react';
import { Volume2, VolumeX, Mic, Keyboard, RotateCcw, HelpCircle, Trophy } from 'lucide-react';

export type GameMode = 'ai' | 'solo' | 'pvp';
export type InputMode = 'text' | 'voice';

interface HeaderProps {
  gameMode: GameMode;
  onSelectGameMode: (mode: GameMode) => void;
  inputMode: InputMode;
  onToggleInputMode: (mode: InputMode) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isTtsEnabled: boolean;
  onToggleTts: () => void;
  onOpenRules: () => void;
  onOpenStats: () => void;
  onResetGame: () => void;
  isPlaying: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  gameMode,
  onSelectGameMode,
  inputMode,
  onToggleInputMode,
  isMuted,
  onToggleMute,
  isTtsEnabled,
  onToggleTts,
  onOpenRules,
  onOpenStats,
  onResetGame,
  isPlaying,
}) => {
  return (
    <header className="w-full bg-[#050505]/95 backdrop-blur-md border-b border-white/10 sticky top-0 z-30">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Brand Zone: 1 text element with uppercase micro-header */}
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold">
            GAME SESSION • 10S
          </span>
          <span className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
            WORD_CHAIN<span className="text-yellow-400">_v1.0</span>
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Input Mode Toggle Pill */}
          <div className="flex items-center bg-neutral-900 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => onToggleInputMode('text')}
              title="키보드 텍스트 입력 모드"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                inputMode === 'text'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline uppercase tracking-wider text-[11px]">KEYBOARD</span>
            </button>
            <button
              onClick={() => onToggleInputMode('voice')}
              title="음성 마이크 인식 모드"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                inputMode === 'voice'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden sm:inline uppercase tracking-wider text-[11px]">VOICE</span>
            </button>
          </div>

          {/* Sound Mute Button */}
          <button
            onClick={onToggleMute}
            title={isMuted ? '효과음 켜기' : '효과음 끄기'}
            className="p-2 rounded-xl bg-neutral-900 text-neutral-300 hover:text-white border border-white/10 hover:border-white/30 transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-neutral-500" /> : <Volume2 className="w-4 h-4 text-yellow-400" />}
          </button>

          {/* Stats Button */}
          <button
            onClick={onOpenStats}
            title="기록 및 통계"
            className="p-2 rounded-xl bg-neutral-900 text-neutral-300 hover:text-white border border-white/10 hover:border-white/30 transition-colors"
          >
            <Trophy className="w-4 h-4 text-white" />
          </button>

          {/* Rules / Help */}
          <button
            onClick={onOpenRules}
            title="게임 룰 & 두음법칙 안내"
            className="p-2 rounded-xl bg-neutral-900 text-neutral-300 hover:text-white border border-white/10 hover:border-white/30 transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-white/80" />
          </button>

          {/* Reset / Restart */}
          {isPlaying && (
            <button
              onClick={onResetGame}
              title="게임 다시 시작"
              className="p-2 rounded-xl bg-red-950/60 text-red-400 hover:bg-red-900/60 border border-red-500/40 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

