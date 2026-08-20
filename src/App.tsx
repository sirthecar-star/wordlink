/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header, GameMode, InputMode } from './components/Header';
import { TimerGauge } from './components/TimerGauge';
import { WordRelayView, WordHistoryItem } from './components/WordRelayView';
import { GameInputArea } from './components/GameInputArea';
import { ScoreBoard } from './components/ScoreBoard';
import { GameModeSelector } from './components/GameModeSelector';
import { GameOverModal } from './components/GameOverModal';
import { RulesModal } from './components/RulesModal';
import { StatsModal } from './components/StatsModal';
import {
  getRandomStartingWord,
  validatePlayerWord,
  pickNextAiWord,
  findWordsStartingWith,
  getWordMeaning,
  WordItem
} from './data/koreanDictionary';
import { getDueumAlternatives } from './utils/dueum';
import { sound } from './utils/sound';
import { speechService } from './utils/speechSynthesis';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';

const DEFAULT_TURN_TIME_LIMIT = 10.0; // 기본 10초 제한시간
const EASY_TURN_TIME_LIMIT = 15.0; // 초급 15초 제한시간

export default function App() {
  // Game Configuration & Navigation
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [gameMode, setGameMode] = useState<GameMode>('ai');
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [aiDifficulty, setAiDifficulty] = useState<'easy' | 'normal' | 'hard'>('normal');

  // Modals
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);

  // Audio Settings
  const [isMuted, setIsMuted] = useState(false);
  const [isTtsEnabled, setIsTtsEnabled] = useState(true);

  // Game Engine State
  const [currentWord, setCurrentWord] = useState<string>('');
  const [currentMeaning, setCurrentMeaning] = useState<string>('');
  const [history, setHistory] = useState<WordHistoryItem[]>([]);
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set());
  const [activePlayer, setActivePlayer] = useState<'player' | 'ai' | 'player1' | 'player2'>('player');

  // Score & Streak State (사용자 요구: 계속된 횟수로 점수 매김)
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [lastScoreGain, setLastScoreGain] = useState<number | null>(null);

  // Turn time limit based on difficulty (초급: 15초, 중급/고급: 10초)
  const currentTurnLimit = aiDifficulty === 'easy' ? EASY_TURN_TIME_LIMIT : DEFAULT_TURN_TIME_LIMIT;

  // Timer State
  const [timeLeft, setTimeLeft] = useState<number>(DEFAULT_TURN_TIME_LIMIT);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Feedback & Hints
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hintWord, setHintWord] = useState<string | null>(null);
  const [hintsLeft, setHintsLeft] = useState<number>(3);

  // Game Over Details & Suggestions
  const [gameOverReason, setGameOverReason] = useState<'timeout' | 'giveup' | 'noword' | 'wrong' | 'win'>('timeout');
  const [winnerName, setWinnerName] = useState<string | undefined>(undefined);
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);
  const [suggestedWords, setSuggestedWords] = useState<string[]>([]);

  // Local Storage Persistent Stats
  const [highScore, setHighScore] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [totalGames, setTotalGames] = useState<number>(0);
  const [totalWords, setTotalWords] = useState<number>(0);

  // References for Timers
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const aiTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const turnStartTimeRef = useRef<number>(Date.now());
  const lastTickSecondRef = useRef<number>(10);

  // Persistent stats loader
  useEffect(() => {
    try {
      const savedHighScore = localStorage.getItem('wordrelay_high_score');
      const savedBestStreak = localStorage.getItem('wordrelay_best_streak');
      const savedTotalGames = localStorage.getItem('wordrelay_total_games');
      const savedTotalWords = localStorage.getItem('wordrelay_total_words');

      if (savedHighScore) setHighScore(parseInt(savedHighScore, 10));
      if (savedBestStreak) setBestStreak(parseInt(savedBestStreak, 10));
      if (savedTotalGames) setTotalGames(parseInt(savedTotalGames, 10));
      if (savedTotalWords) setTotalWords(parseInt(savedTotalWords, 10));
    } catch {
      // ignore
    }
  }, []);

  // Update persistent stats helper
  const updateSavedStats = useCallback((finalScore: number, finalStreak: number, wordsAdded: number) => {
    try {
      let isNewHigh = false;
      if (finalScore > highScore) {
        setHighScore(finalScore);
        localStorage.setItem('wordrelay_high_score', finalScore.toString());
        isNewHigh = true;
      }
      if (finalStreak > bestStreak) {
        setBestStreak(finalStreak);
        localStorage.setItem('wordrelay_best_streak', finalStreak.toString());
      }
      const newTotalGames = totalGames + 1;
      const newTotalWords = totalWords + wordsAdded;
      setTotalGames(newTotalGames);
      setTotalWords(newTotalWords);
      localStorage.setItem('wordrelay_total_games', newTotalGames.toString());
      localStorage.setItem('wordrelay_total_words', newTotalWords.toString());

      return isNewHigh;
    } catch {
      return false;
    }
  }, [highScore, bestStreak, totalGames, totalWords]);

  // Speech Recognition Hook
  const {
    isListening,
    transcript: speechTranscript,
    interimTranscript: speechInterim,
    error: speechError,
    startListening,
    stopListening,
  } = useSpeechRecognition();

  // Mute Handler
  const handleToggleMute = useCallback(() => {
    const next = !isMuted;
    setIsMuted(next);
    sound.setMuted(next);
  }, [isMuted]);

  // TTS Handler
  const handleToggleTts = useCallback(() => {
    const next = !isTtsEnabled;
    setIsTtsEnabled(next);
    speechService.setEnabled(next);
  }, [isTtsEnabled]);

  // End Game Trigger
  const handleGameOver = useCallback((reason: 'timeout' | 'giveup' | 'noword' | 'wrong' | 'win', winner?: string) => {
    setIsTimerRunning(false);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);

    // 복기용 추천 단어 계산 (마지막 글자로 시작하는 미사용 단어 최대 3개)
    const lastChar = currentWord ? currentWord[currentWord.length - 1] : '';
    if (lastChar) {
      const candidates = findWordsStartingWith(lastChar, usedWords).slice(0, 3).map((w) => w.word);
      setSuggestedWords(candidates);
    } else {
      setSuggestedWords([]);
    }

    setGameState('gameover');
    setGameOverReason(reason);
    setWinnerName(winner);

    const isNew = updateSavedStats(score, maxStreak, history.length);
    setIsNewHighScore(isNew);

    if (reason === 'win') {
      sound.playComboFanfare();
    } else {
      sound.playGameOver();
    }
  }, [score, maxStreak, history.length, currentWord, usedWords, updateSavedStats]);

  // 타이머 로직 (100ms 정밀도, 난이도별 15.0초 / 10.0초 지원)
  useEffect(() => {
    if (gameState !== 'playing' || !isTimerRunning) {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const nextTime = Math.max(0, prev - 0.1);
        const currentIntSec = Math.ceil(nextTime);

        // 초가 바뀔 때 사운드 출력
        if (currentIntSec !== lastTickSecondRef.current && currentIntSec >= 1 && currentIntSec <= currentTurnLimit) {
          lastTickSecondRef.current = currentIntSec;
          if (currentIntSec <= 3) {
            sound.playTick(true); // 3초 이하 긴급 틱
          } else if (currentIntSec <= 5) {
            sound.playTick(false);
          }
        }

        // 제한 시간 초과 검사
        if (nextTime <= 0.05) {
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

          // PvP 모드에서는 현재 플레이어가 시간초과면 상대 플레이어가 승리
          if (gameMode === 'pvp') {
            const winner = activePlayer === 'player1' ? '2P 플레이어' : '1P 플레이어';
            handleGameOver('timeout', winner);
          } else {
            handleGameOver('timeout');
          }
          return 0;
        }

        return nextTime;
      });
    }, 100);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [gameState, isTimerRunning, gameMode, activePlayer, currentTurnLimit, handleGameOver]);

  // Start New Game Session
  const handleStartGame = useCallback(() => {
    // 봇 또는 플레이어 첫 단어 결정
    const initialWord = getRandomStartingWord();

    setCurrentWord(initialWord.word);
    setCurrentMeaning(initialWord.meaning);
    setUsedWords(new Set([initialWord.word]));
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setLastScoreGain(null);
    setErrorMessage(null);
    setHintWord(null);
    setHintsLeft(3);
    setSuggestedWords([]);
    setTimeLeft(currentTurnLimit);
    lastTickSecondRef.current = Math.ceil(currentTurnLimit);
    turnStartTimeRef.current = Date.now();

    const initialHistoryItem: WordHistoryItem = {
      id: 'start-0',
      word: initialWord.word,
      speaker: 'player',
      meaning: initialWord.meaning,
      timeSpent: 0,
    };

    setHistory([initialHistoryItem]);
    setGameState('playing');
    setActivePlayer(gameMode === 'pvp' ? 'player1' : 'player');
    setIsTimerRunning(true);

    if (isTtsEnabled) {
      speechService.speak(`게임 시작! 첫 단어는 ${initialWord.word}입니다.`);
    }
  }, [gameMode, isTtsEnabled, currentTurnLimit]);

  // Reset/Restart Game
  const handleResetGame = useCallback(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    stopListening();
    handleStartGame();
  }, [handleStartGame, stopListening]);

  // AI Turn Execution
  const triggerAiTurn = useCallback((prevWord: string, currentUsed: Set<string>) => {
    setActivePlayer('ai');
    setTimeLeft(currentTurnLimit);
    lastTickSecondRef.current = Math.ceil(currentTurnLimit);
    turnStartTimeRef.current = Date.now();
    setIsTimerRunning(true);

    const targetChar = prevWord[prevWord.length - 1];

    // AI 사고 시간 시뮬레이션 (1.0 ~ 2.2초 사이)
    const thinkingDelay = Math.floor(Math.random() * 1200) + 1000;

    aiTimeoutRef.current = setTimeout(() => {
      const nextWordItem = pickNextAiWord(targetChar, currentUsed, aiDifficulty);

      if (!nextWordItem) {
        // AI가 단어를 잇지 못함 -> 플레이어 승리!
        handleGameOver('win', '플레이어');
        return;
      }

      const timeSpent = (Date.now() - turnStartTimeRef.current) / 1000;
      const dueumChars = getDueumAlternatives(targetChar);
      const isDueum = dueumChars.length > 1 && nextWordItem.word[0] !== targetChar;

      // Update AI word state
      const updatedUsed = new Set(currentUsed);
      updatedUsed.add(nextWordItem.word);
      setUsedWords(updatedUsed);
      setCurrentWord(nextWordItem.word);
      setCurrentMeaning(nextWordItem.meaning);

      const aiHistoryItem: WordHistoryItem = {
        id: `ai-${Date.now()}`,
        word: nextWordItem.word,
        speaker: 'ai',
        meaning: nextWordItem.meaning,
        timeSpent,
        dueumApplied: isDueum,
      };

      setHistory((prev) => [...prev, aiHistoryItem]);
      sound.playSuccess(1);

      if (isTtsEnabled) {
        speechService.speak(nextWordItem.word);
      }

      // 플레이어 턴으로 다시 전환
      setActivePlayer('player');
      setTimeLeft(currentTurnLimit);
      lastTickSecondRef.current = Math.ceil(currentTurnLimit);
      turnStartTimeRef.current = Date.now();
      setHintWord(null);
      setErrorMessage(null);
    }, thinkingDelay);
  }, [aiDifficulty, isTtsEnabled, currentTurnLimit, handleGameOver]);

  // 단어 입력 제출 처리 (플레이어 공통)
  const handleSubmitWord = useCallback((inputWord: string) => {
    if (gameState !== 'playing' || (gameMode === 'ai' && activePlayer === 'ai')) {
      return;
    }

    setErrorMessage(null);

    // 현재 끝 글자
    const targetChar = currentWord ? currentWord[currentWord.length - 1] : null;

    // 단어 유효성 및 룰 검증
    const validation = validatePlayerWord(inputWord, targetChar, usedWords);

    if (!validation.isValid) {
      setErrorMessage(validation.reason || '올바른 단어가 아닙니다.');
      sound.playError();
      return;
    }

    const word = validation.word!;
    const timeSpent = Math.max(0.1, (Date.now() - turnStartTimeRef.current) / 1000);
    const meaning = getWordMeaning(word);

    // 1. 계속된 횟수 (콤보) 증가
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    const nextMaxStreak = Math.max(maxStreak, nextStreak);
    setMaxStreak(nextMaxStreak);

    // 2. 점수 계산 (글자수 + 남은시간보너스 + 연속 콤보 배수 + 긴단어보너스)
    const charScore = word.length * 15;
    const speedBonus = Math.floor(Math.max(0, timeLeft) * 5);
    const longWordBonus = word.length >= 4 ? 50 : 0;
    const dueumBonus = validation.dueumApplied ? 30 : 0;
    const streakMultiplier = 1 + Math.min(nextStreak, 20) * 0.2;

    const gainedScore = Math.floor((charScore + speedBonus + longWordBonus + dueumBonus) * streakMultiplier);
    setScore((prev) => prev + gainedScore);
    setLastScoreGain(gainedScore);

    // 3. 사운드 및 이펙트
    if (nextStreak % 5 === 0) {
      sound.playComboFanfare(); // 5, 10, 15콤보 팡파레
    } else {
      sound.playSuccess(nextStreak);
    }

    // 4. 단어 등록 및 히스토리 업데이트
    const newUsed = new Set(usedWords);
    newUsed.add(word);
    setUsedWords(newUsed);
    setCurrentWord(word);
    setCurrentMeaning(meaning);

    const historyItem: WordHistoryItem = {
      id: `p-${Date.now()}`,
      word,
      speaker: gameMode === 'pvp' ? (activePlayer as any) : 'player',
      meaning,
      timeSpent,
      dueumApplied: validation.dueumApplied,
      scoreGained: gainedScore,
    };

    setHistory((prev) => [...prev, historyItem]);
    setHintWord(null);

    // 5. 다음 턴 전환
    if (gameMode === 'ai') {
      triggerAiTurn(word, newUsed);
    } else if (gameMode === 'pvp') {
      const nextP = activePlayer === 'player1' ? 'player2' : 'player1';
      setActivePlayer(nextP);
      setTimeLeft(currentTurnLimit);
      lastTickSecondRef.current = Math.ceil(currentTurnLimit);
      turnStartTimeRef.current = Date.now();
    } else {
      // 1인 릴레이 모드: 타이머 즉시 리셋 후 계속 플레이어 턴 유지
      setTimeLeft(currentTurnLimit);
      lastTickSecondRef.current = Math.ceil(currentTurnLimit);
      turnStartTimeRef.current = Date.now();
    }
  }, [
    gameState,
    gameMode,
    activePlayer,
    currentWord,
    usedWords,
    streak,
    maxStreak,
    timeLeft,
    currentTurnLimit,
    triggerAiTurn,
  ]);

  // 힌트 사용 핸들러
  const handleUseHint = useCallback(() => {
    if (hintsLeft <= 0 || !currentWord || activePlayer === 'ai') return;

    const targetChar = currentWord[currentWord.length - 1];
    const candidates = findWordsStartingWith(targetChar, usedWords);

    if (candidates.length > 0) {
      const randomHint = candidates[Math.floor(Math.random() * candidates.length)];
      setHintWord(randomHint.word);
      setHintsLeft((prev) => prev - 1);
    } else {
      setErrorMessage('이어갈 수 있는 힌트 단어가 없습니다!');
    }
  }, [hintsLeft, currentWord, activePlayer, usedWords]);

  // 통계 리셋 핸들러
  const handleResetStats = useCallback(() => {
    localStorage.removeItem('wordrelay_high_score');
    localStorage.removeItem('wordrelay_best_streak');
    localStorage.removeItem('wordrelay_total_games');
    localStorage.removeItem('wordrelay_total_words');
    setHighScore(0);
    setBestStreak(0);
    setTotalGames(0);
    setTotalWords(0);
  }, []);

  const targetChar = currentWord ? currentWord[currentWord.length - 1] : '';

  const getActivePlayerDisplayName = () => {
    if (gameMode === 'pvp') {
      return activePlayer === 'player1' ? '1P 플레이어' : '2P 플레이어';
    }
    if (gameMode === 'ai') {
      return activePlayer === 'ai' ? '🤖 AI 봇' : '당신';
    }
    return '당신';
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col selection:bg-yellow-400 selection:text-black bg-dot-grid">
      {/* 1. Header (Sticky Top Bar) */}
      <Header
        gameMode={gameMode}
        onSelectGameMode={(mode) => {
          setGameMode(mode);
          if (gameState === 'playing') {
            setGameState('idle');
          }
        }}
        inputMode={inputMode}
        onToggleInputMode={setInputMode}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isTtsEnabled={isTtsEnabled}
        onToggleTts={handleToggleTts}
        onOpenRules={() => setIsRulesOpen(true)}
        onOpenStats={() => setIsStatsOpen(true)}
        onResetGame={handleResetGame}
        isPlaying={gameState === 'playing'}
      />

      {/* 2. Main Content Viewport */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-5">
        {gameState === 'idle' ? (
          /* Mode Selector & Welcome Lobby */
          <div className="my-auto py-4">
            <GameModeSelector
              selectedMode={gameMode}
              onSelectMode={setGameMode}
              aiDifficulty={aiDifficulty}
              onChangeDifficulty={setAiDifficulty}
              onStartGame={handleStartGame}
              highScore={highScore}
              bestStreak={bestStreak}
            />
          </div>
        ) : (
          /* Active Playing Screen */
          <div className="flex flex-col gap-5">
            {/* Score & Consecutive Streak Bar */}
            <ScoreBoard
              score={score}
              streak={streak}
              maxStreak={maxStreak}
              wordCount={history.length}
              lastScoreGain={lastScoreGain}
              highScore={highScore}
            />

            {/* Timer Gauge (15초 초급 / 10초 일반) */}
            <TimerGauge
              timeLeft={timeLeft}
              maxTime={currentTurnLimit}
              isActive={gameState === 'playing'}
              currentPlayerName={getActivePlayerDisplayName()}
              isUrgent={timeLeft <= 3.0}
            />

            {/* Word Relay Box & History Timeline */}
            <WordRelayView
              currentWord={currentWord}
              currentMeaning={currentMeaning}
              history={history}
              gameMode={gameMode}
              activePlayer={activePlayer}
              hintWord={hintWord}
              onUseHint={handleUseHint}
              hintsLeft={hintsLeft}
            />

            {/* Text / Voice Input Area */}
            <GameInputArea
              inputMode={inputMode}
              onToggleInputMode={setInputMode}
              targetChar={targetChar}
              onSubmitWord={handleSubmitWord}
              disabled={gameState !== 'playing' || (gameMode === 'ai' && activePlayer === 'ai')}
              isListening={isListening}
              speechTranscript={speechTranscript}
              speechInterim={speechInterim}
              speechError={speechError}
              onStartListening={startListening}
              onStopListening={stopListening}
              errorMessage={errorMessage}
              activePlayerName={getActivePlayerDisplayName()}
            />
          </div>
        )}
      </main>

      {/* 3. Footer */}
      <footer className="w-full border-t border-white/10 py-4 text-center text-xs text-white/40 font-mono">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="tracking-wider uppercase font-bold text-[11px] text-white/50">
            끝말잇기 타임어택 릴레이 • 국립국어원 표준 두음법칙 공식 지원
          </span>
          <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wider">
            <button
              onClick={() => setIsRulesOpen(true)}
              className="text-white/60 hover:text-white transition-colors"
            >
              RULES
            </button>
            <span className="text-white/20">•</span>
            <button
              onClick={() => setIsStatsOpen(true)}
              className="text-white/60 hover:text-white transition-colors"
            >
              STATISTICS
            </button>
          </div>
        </div>
      </footer>

      {/* 4. Modals */}
      <GameOverModal
        isOpen={gameState === 'gameover'}
        reason={gameOverReason}
        finalScore={score}
        maxStreak={maxStreak}
        wordCount={history.length}
        isNewHighScore={isNewHighScore}
        history={history}
        timeLimit={currentTurnLimit}
        lastWord={currentWord}
        targetChar={targetChar}
        suggestedWords={suggestedWords}
        onRestart={handleStartGame}
        onGoHome={() => setGameState('idle')}
        winnerName={winnerName}
        activePlayerName={getActivePlayerDisplayName()}
      />

      <RulesModal
        isOpen={isRulesOpen}
        onClose={() => setIsRulesOpen(false)}
      />

      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        highScore={highScore}
        bestStreak={bestStreak}
        totalGames={totalGames}
        totalWords={totalWords}
        onResetStats={handleResetStats}
      />
    </div>
  );
}
