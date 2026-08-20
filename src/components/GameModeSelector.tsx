import React from 'react';
import { Bot, User, Users, Play, Sparkles, Mic, Clock, Award } from 'lucide-react';
import { GameMode } from './Header';

interface GameModeSelectorProps {
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  aiDifficulty: 'easy' | 'normal' | 'hard';
  onChangeDifficulty: (diff: 'easy' | 'normal' | 'hard') => void;
  onStartGame: () => void;
  highScore: number;
  bestStreak: number;
}

export const GameModeSelector: React.FC<GameModeSelectorProps> = ({
  selectedMode,
  onSelectMode,
  aiDifficulty,
  onChangeDifficulty,
  onStartGame,
  highScore,
  bestStreak,
}) => {
  return (
    <div className="w-full max-w-2xl mx-auto bg-[#050505] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl flex flex-col gap-6">
      {/* Intro Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-white/10 text-yellow-400 text-xs font-bold uppercase tracking-widest mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>10-SECOND SPEED RELAY</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
          SELECT GAME MODE
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 mt-1.5 max-w-md mx-auto">
          제한시간 안에 단어를 잇고 연속 콤보로 최고 점수에 도전하세요. (초급 15초 / 일반 10초)
        </p>
      </div>

      {/* Mode Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Mode 1: AI 대전 */}
        <button
          type="button"
          onClick={() => onSelectMode('ai')}
          className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
            selectedMode === 'ai'
              ? 'bg-white text-black border-white shadow-xl ring-2 ring-white/30 scale-[1.02]'
              : 'bg-[#0a0a0a] text-white border-white/10 hover:border-white/30 hover:bg-neutral-900'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-2.5 rounded-xl ${selectedMode === 'ai' ? 'bg-black text-white' : 'bg-neutral-800 text-white'}`}>
              <Bot className="w-5 h-5" />
            </div>
            {selectedMode === 'ai' && (
              <span className="w-2.5 h-2.5 rounded-full bg-black" />
            )}
          </div>
          <div>
            <span className={`text-[10px] tracking-[0.2em] uppercase font-bold block ${selectedMode === 'ai' ? 'text-black/60' : 'text-white/40'}`}>
              MODE 01
            </span>
            <h3 className="font-black text-lg tracking-tight uppercase mt-0.5">AI 상대 대전</h3>
            <p className={`text-xs mt-1 leading-relaxed ${selectedMode === 'ai' ? 'text-neutral-700' : 'text-neutral-400'}`}>
              인공지능 봇과 10초 릴레이 승부를 겨룹니다.
            </p>
          </div>
        </button>

        {/* Mode 2: 1인 무한 릴레이 */}
        <button
          type="button"
          onClick={() => onSelectMode('solo')}
          className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
            selectedMode === 'solo'
              ? 'bg-white text-black border-white shadow-xl ring-2 ring-white/30 scale-[1.02]'
              : 'bg-[#0a0a0a] text-white border-white/10 hover:border-white/30 hover:bg-neutral-900'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-2.5 rounded-xl ${selectedMode === 'solo' ? 'bg-black text-white' : 'bg-neutral-800 text-white'}`}>
              <User className="w-5 h-5" />
            </div>
            {selectedMode === 'solo' && (
              <span className="w-2.5 h-2.5 rounded-full bg-black" />
            )}
          </div>
          <div>
            <span className={`text-[10px] tracking-[0.2em] uppercase font-bold block ${selectedMode === 'solo' ? 'text-black/60' : 'text-white/40'}`}>
              MODE 02
            </span>
            <h3 className="font-black text-lg tracking-tight uppercase mt-0.5">혼자서 콤보</h3>
            <p className={`text-xs mt-1 leading-relaxed ${selectedMode === 'solo' ? 'text-neutral-700' : 'text-neutral-400'}`}>
              10초마다 스스로 이어 최대 연속 콤보를 기록합니다.
            </p>
          </div>
        </button>

        {/* Mode 3: 2인 로컬 대결 */}
        <button
          type="button"
          onClick={() => onSelectMode('pvp')}
          className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
            selectedMode === 'pvp'
              ? 'bg-white text-black border-white shadow-xl ring-2 ring-white/30 scale-[1.02]'
              : 'bg-[#0a0a0a] text-white border-white/10 hover:border-white/30 hover:bg-neutral-900'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-2.5 rounded-xl ${selectedMode === 'pvp' ? 'bg-black text-white' : 'bg-neutral-800 text-white'}`}>
              <Users className="w-5 h-5" />
            </div>
            {selectedMode === 'pvp' && (
              <span className="w-2.5 h-2.5 rounded-full bg-black" />
            )}
          </div>
          <div>
            <span className={`text-[10px] tracking-[0.2em] uppercase font-bold block ${selectedMode === 'pvp' ? 'text-black/60' : 'text-white/40'}`}>
              MODE 03
            </span>
            <h3 className="font-black text-lg tracking-tight uppercase mt-0.5">2인 로컬 대결</h3>
            <p className={`text-xs mt-1 leading-relaxed ${selectedMode === 'pvp' ? 'text-neutral-700' : 'text-neutral-400'}`}>
              한 기기에서 1P / 2P로 10초씩 번갈아 승부합니다.
            </p>
          </div>
        </button>
      </div>

      {/* AI Difficulty Options */}
      {selectedMode === 'ai' && (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs uppercase tracking-wider font-bold text-white/70 font-mono">
            AI DIFFICULTY LEVEL:
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {(['easy', 'normal', 'hard'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => onChangeDifficulty(diff)}
                className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase transition-all ${
                  aiDifficulty === diff
                    ? 'bg-white text-black font-black'
                    : 'bg-neutral-900 text-white/50 hover:text-white border border-white/5'
                }`}
              >
                {diff === 'easy' ? '초급 (15초 넉넉)' : diff === 'normal' ? '중급 (10초 표준)' : '고수 (10초 달인)'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Key Feature Badges */}
      <div className="grid grid-cols-3 gap-2 py-1">
        <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#0a0a0a] border border-white/10">
          <Clock className="w-4 h-4 text-white mb-1" />
          <span className="text-xs font-black uppercase text-white tracking-wider">10초 제한</span>
          <span className="text-[10px] text-white/40 uppercase font-mono mt-0.5">TIME ATTACK</span>
        </div>
        <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#0a0a0a] border border-white/10">
          <Mic className="w-4 h-4 text-red-500 mb-1" />
          <span className="text-xs font-black uppercase text-white tracking-wider">음성 인식</span>
          <span className="text-[10px] text-white/40 uppercase font-mono mt-0.5">VOICE COMMAND</span>
        </div>
        <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#0a0a0a] border border-white/10">
          <Award className="w-4 h-4 text-yellow-400 mb-1" />
          <span className="text-xs font-black uppercase text-white tracking-wider">콤보 점수</span>
          <span className="text-[10px] text-white/40 uppercase font-mono mt-0.5">STREAK MULT</span>
        </div>
      </div>

      {/* High score reminder */}
      {(highScore > 0 || bestStreak > 0) && (
        <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-neutral-900 border border-white/10 text-xs font-mono">
          <span className="text-white/60 uppercase font-bold">PERSONAL BEST:</span>
          <div className="flex items-center gap-4">
            <span className="text-white">SCORE <b className="text-yellow-400 font-black">{highScore.toLocaleString()}</b></span>
            <span className="text-white">STREAK <b className="text-white font-black">{bestStreak}</b></span>
          </div>
        </div>
      )}

      {/* Start Button matching Bold Typography Style */}
      <button
        type="button"
        onClick={onStartGame}
        className="w-full bg-white text-black hover:bg-neutral-200 font-black py-4 px-6 rounded-2xl text-base sm:text-lg shadow-2xl flex items-center justify-center gap-2 uppercase tracking-widest transition-all active:scale-[0.99]"
      >
        <Play className="w-5 h-5 fill-black" />
        <span>START GAME SESSION</span>
      </button>
    </div>
  );
};

