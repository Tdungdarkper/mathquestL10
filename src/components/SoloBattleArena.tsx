import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Flame,
  Heart,
  Pause,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { BOSS_RUSH_STAGES, getChapterById, getLessonById } from '../data/curriculum';
import {
  BOSS_COUNTER_DAMAGE,
  COMBO_BURST_THRESHOLD,
  COMBO_HEAL_AMOUNT,
  PLAYER_MAX_HP,
  applyBurstHeal,
  calculatePlayerDamage,
  getDifficultyLabel,
  getEndlessQuestionAt,
  getScaledBossHp,
  getTimeLimitForDifficulty,
  selectQuestionsForSession,
} from '../game/rules';
import type {
  BattleMetrics,
  BossHpScale,
  Chapter,
  FloatingDamage,
  GameMode,
  MathQuestion,
  WrongAnswerRecord,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { ArenaCanvas, type ArenaCanvasHandle } from './ArenaCanvas';
import { MathText } from './MathText';

interface SoloBattleArenaProps {
  mode: Extract<GameMode, 'practice' | 'boss_rush'>;
  chapterId: string;
  lessonId: string | 'all';
  bossHpScale: BossHpScale;
  allQuestions: readonly MathQuestion[];
  paused: boolean;
  muted: boolean;
  forceFinishSignal: number;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onFinish: (metrics: BattleMetrics) => void;
}

export function SoloBattleArena({
  mode,
  chapterId,
  lessonId,
  bossHpScale,
  allQuestions,
  paused,
  muted,
  forceFinishSignal,
  onTogglePause,
  onToggleMute,
  onFinish,
}: SoloBattleArenaProps) {
  const stages: Chapter[] = useMemo(
    () => (mode === 'boss_rush' ? BOSS_RUSH_STAGES : [getChapterById(chapterId)]),
    [mode, chapterId]
  );

  const initialDeck = useMemo(
    () =>
      selectQuestionsForSession({
        allQuestions,
        mode,
        chapterId,
        lessonId,
      }),
    [allQuestions, mode, chapterId, lessonId]
  );

  const [stageIndex, setStageIndex] = useState(0);
  const currentStage = stages[stageIndex] ?? stages[0];
  const stageMaxHp = getScaledBossHp(currentStage.boss.maxHp, bossHpScale);

  const [playerHp, setPlayerHp] = useState(PLAYER_MAX_HP);
  const [bossHp, setBossHp] = useState(stageMaxHp);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [burstReady, setBurstReady] = useState(false);
  const [burstDoubleActive, setBurstDoubleActive] = useState(false);

  const [questionCursor, setQuestionCursor] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<MathQuestion>(() =>
    getEndlessQuestionAt({
      cursor: 0,
      initialDeck,
      mode,
      chapterId,
      lessonId,
    })
  );

  const timeLimit = getTimeLimitForDifficulty(currentQuestion.difficulty);
  const [timeLeft, setTimeLeft] = useState<number>(timeLimit);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [phase, setPhase] = useState<'answering' | 'solution_review' | 'transitioning'>('answering');
  const [timeoutTriggered, setTimeoutTriggered] = useState(false);

  const [shakeKey, setShakeKey] = useState(0);
  const [bossAnim, setBossAnim] = useState<'idle' | 'hurt' | 'lunge'>('idle');
  const [floatingDamages, setFloatingDamages] = useState<FloatingDamage[]>([]);
  const [bossImgError, setBossImgError] = useState(false);

  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [wrongHistory, setWrongHistory] = useState<WrongAnswerRecord[]>([]);
  const [totalDamageDealt, setTotalDamageDealt] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const canvasRef = useRef<ArenaCanvasHandle | null>(null);
  const floatIdRef = useRef(1);
  const finishedRef = useRef(false);
  const lastTickSecondRef = useRef<number>(-1);

  const pushFloat = useCallback(
    (text: string, target: FloatingDamage['target'], tone: FloatingDamage['tone']) => {
      const id = floatIdRef.current++;
      setFloatingDamages((prev) => [...prev, { id, text, target, tone }]);
      window.setTimeout(() => {
        setFloatingDamages((prev) => prev.filter((item) => item.id !== id));
      }, 1050);
    },
    []
  );

  // Elapsed battle clock
  useEffect(() => {
    if (paused || finishedRef.current) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const finishBattle = useCallback(
    (params: {
      victory: boolean;
      finalPlayerHp: number;
      finalBossHp: number;
      clearedCount: number;
      finalAnswered: number;
      finalCorrect: number;
      finalWrong: number;
      finalWrongHistory: WrongAnswerRecord[];
      finalTotalDmg: number;
      finalMaxCombo: number;
    }) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      if (params.victory) {
        soundEngine.playVictoryFanfare();
      } else {
        soundEngine.playDefeatSting();
      }
      window.setTimeout(() => {
        onFinish({
          victory: params.victory,
          mode,
          bossName: currentStage.boss.name,
          bossHpRemaining: Math.max(0, params.finalBossHp),
          bossMaxHp: stageMaxHp,
          playerHpRemaining: Math.max(0, params.finalPlayerHp),
          questionsAnswered: params.finalAnswered,
          correctCount: params.finalCorrect,
          wrongCount: params.finalWrong,
          wrongHistory: params.finalWrongHistory,
          maxCombo: params.finalMaxCombo,
          totalDamageDealt: params.finalTotalDmg,
          elapsedSeconds,
          stagesCleared: params.clearedCount,
          totalStages: stages.length,
        });
      }, 380);
    },
    [mode, currentStage, stageMaxHp, elapsedSeconds, stages.length, onFinish]
  );

  // Support early finish & review from Pause Modal
  useEffect(() => {
    if (forceFinishSignal > 0 && !finishedRef.current) {
      finishBattle({
        victory: false,
        finalPlayerHp: playerHp,
        finalBossHp: bossHp,
        clearedCount: stageIndex,
        finalAnswered: questionsAnswered,
        finalCorrect: correctCount,
        finalWrong: wrongCount,
        finalWrongHistory: wrongHistory,
        finalTotalDmg: totalDamageDealt,
        finalMaxCombo: maxCombo,
      });
    }
  }, [
    forceFinishSignal,
    finishBattle,
    playerHp,
    bossHp,
    stageIndex,
    questionsAnswered,
    correctCount,
    wrongCount,
    wrongHistory,
    totalDamageDealt,
    maxCombo,
  ]);

  const advanceNextQuestion = useCallback(
    (nextStageIdx?: number) => {
      const nextCursor = questionCursor + 1;
      const nextQ = getEndlessQuestionAt({
        cursor: nextCursor,
        initialDeck,
        mode,
        chapterId,
        lessonId,
      });
      setQuestionCursor(nextCursor);
      setCurrentQuestion(nextQ);
      setTimeLeft(getTimeLimitForDifficulty(nextQ.difficulty));
      setSelectedOption(null);
      setTimeoutTriggered(false);
      setPhase('answering');
      lastTickSecondRef.current = -1;
      if (nextStageIdx !== undefined) {
        setStageIndex(nextStageIdx);
        setBossHp(getScaledBossHp(stages[nextStageIdx].boss.maxHp, bossHpScale));
        setBossImgError(false);
      }
    },
    [questionCursor, initialDeck, mode, chapterId, lessonId, stages, bossHpScale]
  );

  const triggerCounterAttack = useCallback(
    (timedOut: boolean, chosenIdx: number | null) => {
      setTimeoutTriggered(timedOut);
      setPhase('solution_review');
      setCombo(0);
      setBurstReady(false);
      setBurstDoubleActive(false);

      const nextHp = Math.max(0, playerHp - BOSS_COUNTER_DAMAGE);
      const nextAnswered = questionsAnswered + 1;
      const nextWrong = wrongCount + 1;
      const nextHistory: WrongAnswerRecord[] = [
        ...wrongHistory,
        {
          questionNumber: nextAnswered,
          question: currentQuestion,
          selectedOptionIndex: chosenIdx,
          timedOut,
        },
      ];

      setPlayerHp(nextHp);
      setQuestionsAnswered(nextAnswered);
      setWrongCount(nextWrong);
      setWrongHistory(nextHistory);

      soundEngine.playBossCounter();
      setShakeKey((k) => k + 1);
      setBossAnim('lunge');
      window.setTimeout(() => setBossAnim('idle'), 380);
      canvasRef.current?.emitBurst(0.22, 0.35, '#f43f5e', 18);
      pushFloat(`-${BOSS_COUNTER_DAMAGE} HP`, 'player', 'counter');

      if (nextHp <= 0) {
        finishBattle({
          victory: false,
          finalPlayerHp: 0,
          finalBossHp: bossHp,
          clearedCount: stageIndex,
          finalAnswered: nextAnswered,
          finalCorrect: correctCount,
          finalWrong: nextWrong,
          finalWrongHistory: nextHistory,
          finalTotalDmg: totalDamageDealt,
          finalMaxCombo: maxCombo,
        });
      }
    },
    [
      playerHp,
      questionsAnswered,
      wrongCount,
      wrongHistory,
      currentQuestion,
      bossHp,
      stageIndex,
      correctCount,
      totalDamageDealt,
      maxCombo,
      pushFloat,
      finishBattle,
    ]
  );

  const handleSelectOption = useCallback(
    (optIdx: number) => {
      if (paused || phase !== 'answering' || finishedRef.current) return;
      setSelectedOption(optIdx);

      const isCorrect = optIdx === currentQuestion.correctIndex;
      if (!isCorrect) {
        triggerCounterAttack(false, optIdx);
        return;
      }

      // Correct answer: subtract 2 HP (or 4 HP if Combo x2 burst is active)
      setPhase('transitioning');
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      const nextAnswered = questionsAnswered + 1;
      const nextCorrect = correctCount + 1;

      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setQuestionsAnswered(nextAnswered);
      setCorrectCount(nextCorrect);

      const useDouble = burstDoubleActive;
      const { damage, isCrit } = calculatePlayerDamage({
        difficulty: currentQuestion.difficulty,
        timeRemaining: timeLeft,
        timeLimit,
        burstDoubleActive: useDouble,
      });

      if (useDouble) {
        setBurstDoubleActive(false);
      }

      if (nextCombo > 0 && nextCombo % COMBO_BURST_THRESHOLD === 0 && !useDouble) {
        setBurstReady(true);
        soundEngine.playComboReady();
      } else {
        soundEngine.playAttackHit(isCrit);
      }

      const nextBossHp = Math.max(0, bossHp - damage);
      const nextTotalDmg = totalDamageDealt + damage;
      setBossHp(nextBossHp);
      setTotalDamageDealt(nextTotalDmg);

      setBossAnim('hurt');
      window.setTimeout(() => setBossAnim('idle'), 360);
      canvasRef.current?.emitSlash(0.76, 0.28, isCrit ? '#fbbf24' : '#38bdf8');
      canvasRef.current?.emitBurst(0.76, 0.28, isCrit ? '#f59e0b' : '#38bdf8', isCrit ? 28 : 16);
      pushFloat(isCrit ? `BÙNG NỔ -${damage} HP` : `-${damage} HP`, 'boss', isCrit ? 'crit' : 'hit');

      if (nextBossHp <= 0) {
        const cleared = stageIndex + 1;
        if (cleared < stages.length) {
          window.setTimeout(() => {
            pushFloat('HẠ GỤC GIAI ĐOẠN!', 'boss', 'crit');
            advanceNextQuestion(cleared);
          }, 680);
        } else {
          finishBattle({
            victory: true,
            finalPlayerHp: playerHp,
            finalBossHp: 0,
            clearedCount: cleared,
            finalAnswered: nextAnswered,
            finalCorrect: nextCorrect,
            finalWrong: wrongCount,
            finalWrongHistory: wrongHistory,
            finalTotalDmg: nextTotalDmg,
            finalMaxCombo: nextMaxCombo,
          });
        }
      } else {
        window.setTimeout(() => {
          advanceNextQuestion();
        }, 560);
      }
    },
    [
      paused,
      phase,
      currentQuestion,
      combo,
      maxCombo,
      questionsAnswered,
      correctCount,
      burstDoubleActive,
      timeLeft,
      timeLimit,
      bossHp,
      totalDamageDealt,
      stageIndex,
      stages.length,
      playerHp,
      wrongCount,
      wrongHistory,
      triggerCounterAttack,
      pushFloat,
      advanceNextQuestion,
      finishBattle,
    ]
  );

  // Countdown Timer
  useEffect(() => {
    if (paused || phase !== 'answering' || finishedRef.current) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = Math.max(0, Number((prev - 0.1).toFixed(1)));
        const secCeil = Math.ceil(next);
        if (secCeil <= 5 && secCeil > 0 && secCeil !== lastTickSecondRef.current) {
          lastTickSecondRef.current = secCeil;
          soundEngine.playTimerTick();
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [paused, phase]);

  // Handle Timer Expiry cleanly
  useEffect(() => {
    if (timeLeft <= 0 && phase === 'answering' && !paused && !finishedRef.current) {
      triggerCounterAttack(true, null);
    }
  }, [timeLeft, phase, paused, triggerCounterAttack]);

  // Burst Choices
  const handleActivateBurstDouble = () => {
    if (!burstReady) return;
    soundEngine.playComboReady();
    setBurstReady(false);
    setBurstDoubleActive(true);
    pushFloat('x2 SÁT THƯƠNG (-4 HP)', 'player', 'crit');
  };

  const handleActivateBurstHeal = () => {
    if (!burstReady) return;
    soundEngine.playHeal();
    setBurstReady(false);
    setPlayerHp((hp) => applyBurstHeal(hp));
    canvasRef.current?.emitBurst(0.22, 0.35, '#10b981', 16);
    pushFloat(`+${COMBO_HEAL_AMOUNT} HP`, 'player', 'heal');
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        onTogglePause();
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        onToggleMute();
        return;
      }
      if (paused) return;

      if (phase === 'solution_review' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        if (playerHp > 0) {
          advanceNextQuestion();
        }
        return;
      }

      if (phase === 'answering') {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx !== -1) {
          e.preventDefault();
          handleSelectOption(idx);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, phase, playerHp, onTogglePause, onToggleMute, advanceNextQuestion, handleSelectOption]);

  const lessonMeta = getLessonById(currentQuestion.lessonId);
  const playerHpPct = Math.max(0, Math.min(100, (playerHp / PLAYER_MAX_HP) * 100));
  const bossHpPct = Math.max(0, Math.min(100, (bossHp / stageMaxHp) * 100));
  const timerPct = Math.max(0, Math.min(100, (timeLeft / timeLimit) * 100));
  const comboProgress = combo % COMBO_BURST_THRESHOLD;

  return (
    <div
      key={shakeKey}
      className={`relative min-h-screen w-full overflow-x-hidden bg-[#080d17] text-slate-100 ${
        shakeKey > 0 ? 'animate-arena-shake' : ''
      }`}
    >
      {playerHp <= 25 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 shadow-[inset_0_0_90px_rgba(225,29,72,0.45)]"
        />
      )}

      <ArenaCanvas ref={canvasRef} />

      <div className="relative z-30 mx-auto flex min-h-screen max-w-5xl flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6">
        {/* Top HUD Strip */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-base font-bold text-amber-300">
              {mode === 'boss_rush'
                ? `Boss Rush HK1 · Giai đoạn ${stageIndex + 1}/${stages.length}`
                : `Chương ${currentStage.numberRoman} · ${currentStage.title}`}
            </span>
            <span className="text-xs text-slate-300 tabular-nums">
              · Câu #{questionCursor + 1} (∞) ·{' '}
              <strong data-testid="live-correct-count" className="text-emerald-300">
                Đúng {correctCount}
              </strong>{' '}
              /{' '}
              <strong data-testid="live-wrong-count" className="text-rose-300">
                Sai {wrongCount}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:bg-slate-800"
            >
              {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onTogglePause();
              }}
              aria-label="Tạm dừng trận đấu"
              className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              <Pause className="h-3.5 w-3.5" />
              Tạm dừng [P]
            </button>
          </div>
        </header>

        {/* Battle Combatants Stage */}
        <section className="grid grid-cols-1 items-center gap-4 rounded-xl border border-slate-800 bg-[#0d1526]/95 p-4 sm:grid-cols-12 sm:p-5">
          {/* Player Side */}
          <div className="relative space-y-3 sm:col-span-5">
            {floatingDamages
              .filter((f) => f.target === 'player')
              .map((f) => (
                <div
                  key={f.id}
                  className={`animate-float-dmg pointer-events-none absolute left-1/2 top-0 z-40 font-display text-xl font-extrabold whitespace-nowrap ${
                    f.tone === 'heal'
                      ? 'text-emerald-300'
                      : f.tone === 'crit'
                      ? 'text-amber-300'
                      : 'text-rose-400'
                  }`}
                >
                  {f.text}
                </div>
              ))}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  HP Chiến Binh
                </span>
              </div>
              <span
                data-testid="player-hp-value"
                className="font-mono text-lg font-bold text-white tabular-nums"
              >
                {playerHp}/{PLAYER_MAX_HP}
              </span>
            </div>

            <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800">
              <div
                className="absolute inset-y-0 left-0 bg-rose-500/40 transition-all duration-700"
                style={{ width: `${playerHpPct}%` }}
              />
              <div
                className={`relative h-full transition-all duration-200 ${
                  playerHp <= 25 ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${playerHpPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Nộ Combo:</span>
                <div className="flex items-center gap-1.5" aria-label={`Combo hiện tại ${combo}`}>
                  {[0, 1, 2].map((pip) => {
                    const filled =
                      burstReady || (combo > 0 && (comboProgress === 0 ? true : pip < comboProgress));
                    return (
                      <span
                        key={pip}
                        className={`h-2.5 w-6 rounded-sm border transition-colors ${
                          filled
                            ? 'border-amber-300 bg-amber-400'
                            : 'border-slate-700 bg-slate-900'
                        }`}
                      />
                    );
                  })}
                </div>
                <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                  x{combo}
                </span>
              </div>

              {burstDoubleActive && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                  <Zap className="h-3.5 w-3.5" />
                  Đòn kế -4 HP Boss!
                </span>
              )}
            </div>

            {burstReady && (
              <div className="rounded-lg border border-amber-400/60 bg-amber-500/10 p-2.5">
                <p className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  BÙNG NỔ COMBO x3! Chọn tuyệt kỹ:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleActivateBurstDouble}
                    className="flex-1 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap"
                  >
                    x2 Sát thương (-4 HP)
                  </button>
                  <button
                    type="button"
                    onClick={handleActivateBurstHeal}
                    className="flex-1 rounded-md border border-emerald-400/60 bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30 whitespace-nowrap"
                  >
                    Hồi +{COMBO_HEAL_AMOUNT} HP
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Center Timer */}
          <div className="flex flex-col items-center justify-center sm:col-span-2">
            <div
              className={`flex flex-col items-center rounded-xl border px-4 py-2.5 ${
                timeLeft <= 5
                  ? 'border-rose-500/70 bg-rose-950/40 text-rose-200'
                  : 'border-slate-700 bg-slate-900/90 text-slate-100'
              }`}
            >
              <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Clock className="h-3 w-3" />
                Thời gian
              </span>
              <span
                data-testid="question-timer"
                className="font-mono text-2xl font-extrabold tabular-nums"
              >
                {timeLeft.toFixed(1)}s
              </span>
              <div className="mt-1.5 h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-100 ${
                    timeLeft <= 5 ? 'bg-rose-500' : 'bg-sky-400'
                  }`}
                  style={{ width: `${timerPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Boss Side */}
          <div className="relative flex items-center gap-4 sm:col-span-5 sm:flex-row-reverse sm:text-right">
            {floatingDamages
              .filter((f) => f.target === 'boss')
              .map((f) => (
                <div
                  key={f.id}
                  className={`animate-float-dmg pointer-events-none absolute left-1/2 top-0 z-40 font-display text-2xl font-extrabold whitespace-nowrap ${
                    f.tone === 'crit' ? 'text-amber-300' : 'text-sky-300'
                  }`}
                >
                  {f.text}
                </div>
              ))}

            <div
              className={`h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-700 bg-slate-950 sm:h-28 sm:w-28 ${
                bossAnim === 'hurt'
                  ? 'animate-boss-hurt'
                  : bossAnim === 'lunge'
                  ? 'animate-boss-lunge'
                  : ''
              }`}
            >
              {bossImgError ? (
                <div className="flex h-full w-full items-center justify-center bg-slate-900">
                  <Shield className="h-8 w-8 text-amber-400" />
                </div>
              ) : (
                <img
                  src={currentStage.boss.portraitUrl}
                  alt={currentStage.boss.name}
                  referrerPolicy="no-referrer"
                  onError={() => setBossImgError(true)}
                  className="h-full w-full object-cover object-top"
                />
              )}
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2 sm:flex-row-reverse">
                <span className="font-display text-base font-bold text-white">
                  {currentStage.boss.name}
                </span>
                <span
                  data-testid="boss-hp-value"
                  className="font-mono text-base font-bold text-rose-300 tabular-nums"
                >
                  {bossHp}/{stageMaxHp} HP
                </span>
              </div>

              <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800">
                <div
                  className="h-full bg-rose-500 transition-all duration-300"
                  style={{ width: `${bossHpPct}%` }}
                />
              </div>

              <p className="text-xs text-slate-400">
                Đòn đánh đúng: <span className="text-sky-300">-2 HP Boss</span> · Phản đòn: <span className="text-rose-300">-20 HP</span>
              </p>
            </div>
          </div>
        </section>

        {/* Question Card & Options */}
        <main className="flex flex-col">
          <div className="rounded-xl border border-slate-800 bg-[#0d1526]/95 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pb-3 border-b border-slate-800/80">
              <span>
                {lessonMeta ? `Bài ${lessonMeta.number}: ${lessonMeta.title}` : 'Tổng hợp HK1'}
                {currentQuestion.source ? ` · ${currentQuestion.source}` : ''}
              </span>
              <span className="font-medium text-amber-300 tabular-nums">
                Mức độ: {getDifficultyLabel(currentQuestion.difficulty)} · {timeLimit}s
              </span>
            </div>

            <div
              data-testid="question-prompt"
              className="mt-4 text-lg font-medium leading-relaxed text-white sm:text-xl"
            >
              <MathText text={currentQuestion.question} />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isRight = idx === currentQuestion.correctIndex;
                let btnStyle =
                  'border-slate-700/90 bg-slate-900/75 text-slate-100 hover:border-amber-400/70 hover:bg-slate-800/90';

                if (phase !== 'answering') {
                  if (isRight) {
                    btnStyle = 'border-emerald-400 bg-emerald-950/50 text-emerald-100';
                  } else if (isSelected && !isRight) {
                    btnStyle = 'border-rose-500 bg-rose-950/50 text-rose-100';
                  } else {
                    btnStyle = 'border-slate-800 bg-slate-950/40 text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={phase !== 'answering'}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${btnStyle}`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-950 font-mono text-sm font-bold text-amber-300">
                      {idx + 1}
                    </span>
                    <span className="text-base leading-snug">
                      <MathText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>

            {phase === 'solution_review' && (
              <div
                data-testid="solution-panel"
                className="mt-6 rounded-xl border border-rose-500/40 bg-rose-950/25 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-base font-bold text-rose-300 flex items-center gap-2">
                    <Flame className="h-4 w-4" />
                    {timeoutTriggered
                      ? `Hết giờ! ${currentStage.boss.name} phản đòn -${BOSS_COUNTER_DAMAGE} HP`
                      : `Chưa chính xác! ${currentStage.boss.name} phản đòn -${BOSS_COUNTER_DAMAGE} HP`}
                  </p>
                  <span className="text-xs font-medium text-emerald-300">
                    Đáp án đúng: Phương án {currentQuestion.correctIndex + 1} (Đã lưu vào sổ tay câu sai)
                  </span>
                </div>

                <div className="mt-3 rounded-lg border border-slate-800 bg-[#080d17]/90 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">
                    Bí kíp giải nhanh / Lời giải chi tiết
                  </p>
                  <div className="mt-1.5 text-sm leading-relaxed text-slate-200">
                    <MathText text={currentQuestion.explanation} />
                  </div>
                </div>

                {playerHp > 0 && (
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => advanceNextQuestion()}
                      className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400"
                    >
                      Đã hiểu · Tiếp tục chiến đấu
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
