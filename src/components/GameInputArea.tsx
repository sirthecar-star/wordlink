import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, Keyboard, AlertCircle } from 'lucide-react';
import { cleanKoreanWord, getDueumAlternatives } from '../utils/dueum';

interface GameInputAreaProps {
  inputMode: 'text' | 'voice';
  onToggleInputMode: (mode: 'text' | 'voice') => void;
  targetChar: string;
  onSubmitWord: (word: string) => void;
  disabled: boolean;
  isListening: boolean;
  speechTranscript: string;
  speechInterim: string;
  speechError: string | null;
  onStartListening: () => void;
  onStopListening: () => void;
  errorMessage: string | null;
  activePlayerName: string;
}

export const GameInputArea: React.FC<GameInputAreaProps> = ({
  inputMode,
  onToggleInputMode,
  targetChar,
  onSubmitWord,
  disabled,
  isListening,
  speechTranscript,
  speechInterim,
  speechError,
  onStartListening,
  onStopListening,
  errorMessage,
  activePlayerName,
}) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const dueumStarts = targetChar ? getDueumAlternatives(targetChar) : [];

  // Focus automatically in text mode
  useEffect(() => {
    if (inputMode === 'text' && !disabled) {
      inputRef.current?.focus();
    }
  }, [inputMode, disabled, targetChar]);

  // Handle Speech transcript
  useEffect(() => {
    if (speechTranscript && !disabled) {
      const cleaned = cleanKoreanWord(speechTranscript);
      if (cleaned.length >= 2) {
        onSubmitWord(cleaned);
      } else {
        setInputValue(cleaned);
      }
    }
  }, [speechTranscript, disabled, onSubmitWord]);

  const handleTextSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (disabled) return;

    const cleaned = cleanKoreanWord(inputValue);
    if (!cleaned) return;

    onSubmitWord(cleaned);
    setInputValue('');
  };

  return (
    <div className="w-full bg-[#050505] border border-white/10 rounded-3xl p-5 sm:p-8 shadow-2xl flex flex-col gap-4">
      {/* Top micro metadata header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold">
            ACTIVE TURN:
          </span>
          <span className="text-xs font-black uppercase text-white tracking-wider">
            {activePlayerName}
          </span>
          {targetChar && (
            <span className="text-xs text-yellow-400 font-bold bg-neutral-900 border border-white/10 px-2.5 py-0.5 rounded-lg font-mono">
              '{targetChar}'{dueumStarts.length > 1 ? ` / '${dueumStarts[1]}'` : ''} 시작
            </span>
          )}
        </div>

        {/* Input Switch Button */}
        <button
          type="button"
          onClick={() => onToggleInputMode(inputMode === 'text' ? 'voice' : 'text')}
          className="flex items-center gap-1.5 text-xs text-white/60 hover:text-white bg-neutral-900 hover:bg-neutral-800 px-3 py-1.5 rounded-xl border border-white/10 transition-colors uppercase font-bold tracking-wider"
        >
          {inputMode === 'text' ? (
            <>
              <Mic className="w-3.5 h-3.5 text-red-500" />
              <span>VOICE MODE</span>
            </>
          ) : (
            <>
              <Keyboard className="w-3.5 h-3.5 text-white" />
              <span>KEYBOARD MODE</span>
            </>
          )}
        </button>
      </div>

      {/* Input Mode: TEXT with Bold Center Underline Design */}
      {inputMode === 'text' ? (
        <form onSubmit={handleTextSubmit} className="relative flex flex-col items-center justify-center my-2">
          <div className="w-full max-w-2xl relative">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={disabled}
              placeholder={
                disabled
                  ? 'WAITING FOR TURN...'
                  : `'${targetChar}'(으)로 시작하는 단어 입력`
              }
              className="w-full bg-transparent border-b-4 border-white text-3xl sm:text-5xl md:text-6xl font-black text-center pb-4 focus:outline-none placeholder-white/15 uppercase tracking-tight text-white transition-all selection:bg-yellow-400 selection:text-black"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
            />
            
            {/* Submit Button */}
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="submit"
                disabled={disabled || !inputValue.trim()}
                className="bg-white text-black hover:bg-neutral-200 disabled:bg-neutral-900 disabled:text-neutral-600 font-black px-8 py-3 rounded-2xl text-sm transition-all flex items-center gap-2 uppercase tracking-widest active:scale-95 disabled:cursor-not-allowed shadow-lg"
              >
                <span>ENTER WORD</span>
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      ) : (
        /* Input Mode: VOICE with High Impact Push-to-Talk */
        <div className="flex flex-col items-center justify-center py-4 px-2">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              {isListening && (
                <>
                  <span className="absolute inset-0 rounded-3xl bg-red-600/30 animate-ping" />
                  <span className="absolute -inset-2 rounded-3xl bg-red-600/20 animate-pulse" />
                </>
              )}
              <button
                type="button"
                onClick={isListening ? onStopListening : onStartListening}
                disabled={disabled}
                className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-3xl flex flex-col items-center justify-center gap-1.5 transition-all shadow-2xl ${
                  disabled
                    ? 'bg-neutral-900 text-neutral-600 border border-white/5 cursor-not-allowed'
                    : isListening
                    ? 'bg-red-600 text-white shadow-red-600/50 scale-105 ring-4 ring-red-500/40'
                    : 'bg-white text-black hover:bg-neutral-200 active:scale-95 shadow-white/10'
                }`}
              >
                <Mic className={`w-8 h-8 ${isListening ? 'animate-bounce' : ''}`} />
                <span className="text-[11px] font-black uppercase tracking-widest">
                  {isListening ? 'LISTENING' : 'VOICE REC'}
                </span>
              </button>
            </div>

            {/* Live voice feedback */}
            <div className="text-center min-h-[44px] flex flex-col items-center justify-center">
              {isListening ? (
                <div className="flex flex-col items-center gap-1.5">
                  <span className="text-xs text-red-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    SPEAK WORD CLEARLY NOW
                  </span>
                  {speechInterim && (
                    <div className="text-lg font-black text-yellow-400 bg-neutral-900 px-4 py-1.5 rounded-xl border border-white/10 font-mono">
                      "{speechInterim}"
                    </div>
                  )}
                </div>
              ) : (
                <span className="text-xs uppercase tracking-widest text-white/40 font-mono">
                  {disabled ? 'WAITING FOR OPPONENT TURN' : 'PRESS ICON TO START VOICE INPUT'}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Error Message Alert */}
      {(errorMessage || speechError) && (
        <div className="mt-1 flex items-center gap-2.5 bg-red-950/90 border-2 border-red-600 text-white px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold uppercase tracking-wide animate-shake">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMessage || speechError}</span>
        </div>
      )}
    </div>
  );
};

