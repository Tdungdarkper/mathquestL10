import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock, Pause, Shield, Swords, Volume2, VolumeX } from 'lucide-react';
import { CURRICULUM_CHAPTERS, getLessonById } from '../data/curriculum';
import {
  PLAYER_MAX_HP,
  VERSUS_RECOIL_DAMAGE,
  calculatePlayerDamage,
  getDifficultyLabel,
  getEndlessQuestionAt,
  getScaledBossHp,
  getTimeLimitForDifficulty,
  selectQuestionsForSession,
} from '../game/rules';
import type { BattleMetrics, BossHpScale, MathQuestion, WrongAnswerRecord } from '../types/game';
import { soundEngine } from '../utils/sound';
import { ArenaCanvas, type ArenaCanvasHandle } from './ArenaCanvas';
import { MathText } from './MathText';

interface VersusArenaProps {
  bossHpScale: BossHpScale;
  allQuestions: readonly MathQuestion[];
  paused: boolean;
  muted: boolean;
  forceFinishSignal: number;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onFinish: (metrics: BattleMetrics) => void;
}

const P2_KEYS = ['a', 's', 'd', 'f'];
const P2_KEY_LABELS = ['A', 'S', 'D', 'F'];

export function VersusArena({
  bossHpScale,
  allQuestions,
  paused,
  muted,
  forceFinishSignal,
  onTogglePause,
  onToggleMute,
  onFinish,
}: VersusArenaProps) {
  const versusBoss = CURRICULUM_CHAPTERS[3].boss;
  const bossMaxHp = getScaledBossHp(320, bossHpScale);

  const initialDeck = useMemo(
    () =>
      selectQuestionsForSession({
        allQuestions,
        mode: 'versus',
        chapterId: 'ch4',
        lessonId: 'all',
      }),
    [allQuestions]
  );

  const [bossHp, setBossHp] = useState(bossMaxHp);
  const [p1Hp, setP1Hp] = useState(PLAYER_MAX_HP);
  const [p2Hp, setP2Hp] = useState(PLAYER_MAX_HP);
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);

  const [p1Locked, setP1Locked] = useState(false);
  const [p2Locked, setP2Locked] = useState(false);

  const [questionCursor, setQuestionCursor] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<MathQuestion>(() =>
    getEndlessQuestionAt({
      cursor: 0,
      initialDeck,
      mode: 'versus',
      chapterId: 'ch4',
      lessonId: 'all',
    })
  );
  const timeLimit = getTimeLimitForDifficulty(currentQuestion.difficulty);
  const [timeLeft, setTimeLeft] = useState(timeLimit);

  const [phase, setPhase] = useState<'answering' | 'solution_review' | 'round_clear'>('answering');
  const [roundBanner, setRoundBanner] = useState<string | null>(null);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [wrongHistory, setWrongHistory] = useState<WrongAnswerRecord[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [bossImgError, setBossImgError] = useState(false);

  const canvasRef = useRef<ArenaCanvasHandle | null>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (paused || finishedRef.current) return;
    const t = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [paused]);

  const finishVersus = useCallback(
    (params: {
      winnerLabel: string;
      finalBossHp: number;
      finalP1Score: number;
      finalP2Score: number;
      finalAnswered: number;
      finalCorrect: number;
      finalWrong: number;
      finalWrongHistory: WrongAnswerRecord[];
    }) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      soundEngine.playVictoryFanfare();
      window.setTimeout(() => {
        onFinish({
          victory: params.finalBossHp <= 0,
          mode: 'versus',
          bossName: versusBoss.name,
          bossHpRemaining: Math.max(0, params.finalBossHp),
          bossMaxHp,
          playerHpRemaining: Math.max(p1Hp, p2Hp),
          questionsAnswered: params.finalAnswered,
          correctCount: params.finalCorrect,
          wrongCount: params.finalWrong,
          wrongHistory: params.finalWrongHistory,
          maxCombo: 1,
          totalDamageDealt: bossMaxHp - Math.max(0, params.finalBossHp),
          elapsedSeconds,
          stagesCleared: params.finalBossHp <= 0 ? 1 : 0,
          totalStages: 1,
          winnerLabel: params.winnerLabel,
          p1Score: params.finalP1Score,
          p2Score: params.finalP2Score,
        });
      }, 400);
    },
    [versusBoss.name, bossMaxHp, p1Hp, p2Hp, elapsedSeconds, onFinish]
  );

  useEffect(() => {
    if (forceFinishSignal > 0 && !finishedRef.current) {
      const winner =
        p1Score > p2Score
          ? 'Người chơi 1 Dẫn Điểm!'
          : p2Score > p1Score
          ? 'Người chơi 2 Dẫn Điểm!'
          : 'Hai Đấu Thủ Đang Hòa Điểm!';
      finishVersus({
        winnerLabel: winner,
        finalBossHp: bossHp,
        finalP1Score: p1Score,
        finalP2Score: p2Score,
        finalAnswered: questionsAnswered,
        finalCorrect: correctCount,
        finalWrong: wrongCount,
        finalWrongHistory: wrongHistory,
      });
    }
  }, [
    forceFinishSignal,
    p1Score,
    p2Score,
    bossHp,
    questionsAnswered,
    correctCount,
    wrongCount,
    wrongHistory,
    finishVersus,
  ]);

  const nextQuestion = useCallback(() => {
    const nextIdx = questionCursor + 1;
    const nextQ = getEndlessQuestionAt({
      cursor: nextIdx,
      initialDeck,
      mode: 'versus',
      chapterId: 'ch4',
      lessonId: 'all',
    });
    setQuestionCursor(nextIdx);
    setCurrentQuestion(nextQ);
    setTimeLeft(getTimeLimitForDifficulty(nextQ.difficulty));
    setP1Locked(false);
    setP2Locked(false);
    setRoundBanner(null);
    setPhase('answering');
  }, [questionCursor, initialDeck]);

  const handlePlayerAnswer = useCallback(
    (player: 1 | 2, optionIdx: number) => {
      if (paused || phase !== 'answering' || finishedRef.current) return;
      if (player === 1 && p1Locked) return;
      if (player === 2 && p2Locked) return;

      const isCorrect = optionIdx === currentQuestion.correctIndex;
      if (isCorrect) {
        setPhase('round_clear');
        const nextAnswered = questionsAnswered + 1;
        const nextCorrect = correctCount + 1;
        setQuestionsAnswered(nextAnswered);
        setCorrectCount(nextCorrect);

        const { damage, speedBonus } = calculatePlayerDamage({
          difficulty: currentQuestion.difficulty,
          timeRemaining: timeLeft,
          timeLimit,
          burstDoubleActive: false,
        });
        const points = 10 + speedBonus;
        const nextBossHp = Math.max(0, bossHp - damage);
        setBossHp(nextBossHp);
        soundEngine.playAttackHit(false);
        canvasRef.current?.emitBurst(0.5, 0.22, player === 1 ? '#10b981' : '#f59e0b', 22);

        const newP1Score = player === 1 ? p1Score + points : p1Score;
        const newP2Score = player === 2 ? p2Score + points : p2Score;
        setP1Score(newP1Score);
        setP2Score(newP2Score);
        setRoundBanner(`Người chơi ${player} tung đòn -${damage} HP Boss (+${points} điểm)!`);

        if (nextBossHp <= 0) {
          const winner =
            newP1Score > newP2Score
              ? 'Người chơi 1 Chiến Thắng!'
              : newP2Score > newP1Score
              ? 'Người chơi 2 Chiến Thắng!'
              : 'Hòa Nhau Kịch Tính!';
          finishVersus({
            winnerLabel: winner,
            finalBossHp: 0,
            finalP1Score: newP1Score,
            finalP2Score: newP2Score,
            finalAnswered: nextAnswered,
            finalCorrect: nextCorrect,
            finalWrong: wrongCount,
            finalWrongHistory: wrongHistory,
          });
        } else {
          window.setTimeout(() => nextQuestion(), 700);
        }
        return;
      }

      // Wrong answer recoil + record to wrongHistory
      soundEngine.playBossCounter();
      const nextWrong = wrongCount + 1;
      const nextHistory: WrongAnswerRecord[] = [
        ...wrongHistory,
        {
          questionNumber: questionCursor + 1,
          question: currentQuestion,
          selectedOptionIndex: optionIdx,
          timedOut: false,
        },
      ];
      setWrongCount(nextWrong);
      setWrongHistory(nextHistory);

      if (player === 1) {
        const nextP1Hp = Math.max(0, p1Hp - VERSUS_RECOIL_DAMAGE);
        setP1Hp(nextP1Hp);
        setP1Locked(true);
        if (nextP1Hp <= 0) {
          finishVersus({
            winnerLabel: 'Người chơi 2 Chiến Thắng (P1 hết HP)!',
            finalBossHp: bossHp,
            finalP1Score: p1Score,
            finalP2Score: p2Score,
            finalAnswered: questionsAnswered + 1,
            finalCorrect: correctCount,
            finalWrong: nextWrong,
            finalWrongHistory: nextHistory,
          });
          return;
        }
        if (p2Locked) {
          setQuestionsAnswered((n) => n + 1);
          setPhase('solution_review');
        }
      } else {
        const nextP2Hp = Math.max(0, p2Hp - VERSUS_RECOIL_DAMAGE);
        setP2Hp(nextP2Hp);
        setP2Locked(true);
        if (nextP2Hp <= 0) {
          finishVersus({
            winnerLabel: 'Người chơi 1 Chiến Thắng (P2 hết HP)!',
            finalBossHp: bossHp,
            finalP1Score: p1Score,
            finalP2Score: p2Score,
            finalAnswered: questionsAnswered + 1,
            finalCorrect: correctCount,
            finalWrong: nextWrong,
            finalWrongHistory: nextHistory,
          });
          return;
        }
        if (p1Locked) {
          setQuestionsAnswered((n) => n + 1);
          setPhase('solution_review');
        }
      }
    },
    [
      paused,
      phase,
      p1Locked,
      p2Locked,
      currentQuestion,
      questionsAnswered,
      correctCount,
      wrongCount,
      wrongHistory,
      questionCursor,
      timeLeft,
      timeLimit,
      bossHp,
      p1Score,
      p2Score,
      p1Hp,
      p2Hp,
      finishVersus,
      nextQuestion,
    ]
  );

  // Countdown timer
  useEffect(() => {
    if (paused || phase !== 'answering' || finishedRef.current) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, Number((prev - 0.1).toFixed(1))));
    }, 100);
    return () => window.clearInterval(t);
  }, [paused, phase]);

  useEffect(() => {
    if (timeLeft <= 0 && phase === 'answering' && !paused && !finishedRef.current) {
      soundEngine.playBossCounter();
      setQuestionsAnswered((n) => n + 1);
      setWrongCount((w) => w + 1);
      setWrongHistory((prev) => [
        ...prev,
        {
          questionNumber: questionCursor + 1,
          question: currentQuestion,
          selectedOptionIndex: null,
          timedOut: true,
        },
      ]);
      setPhase('solution_review');
    }
  }, [timeLeft, phase, paused, questionCursor, currentQuestion]);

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
        nextQuestion();
        return;
      }

      if (phase === 'answering') {
        const p1Idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (p1Idx !== -1) {
          e.preventDefault();
          handlePlayerAnswer(1, p1Idx);
          return;
        }
        const p2Idx = P2_KEYS.indexOf(e.key.toLowerCase());
        if (p2Idx !== -1) {
          e.preventDefault();
          handlePlayerAnswer(2, p2Idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, phase, onTogglePause, onToggleMute, nextQuestion, handlePlayerAnswer]);

  const lessonMeta = getLessonById(currentQuestion.lessonId);
  const bossPct = Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100));

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#080d17] text-slate-100">
      <ArenaCanvas ref={canvasRef} />

      <div className="relative z-30 mx-auto flex min-h-screen max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Swords className="h-5 w-5 text-sky-400" />
            <span className="font-display text-base font-bold text-white">
              Đối Kháng 1v1 · Câu #{questionCursor + 1} (∞)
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
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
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
              className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap"
            >
              <Pause className="h-3.5 w-3.5" />
              Tạm dừng [P]
            </button>
          </div>
        </header>

        {/* Shared Boss Banner */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#0d1526]/95 p-4">
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 overflow-hidden rounded-lg border border-slate-700 bg-slate-950">
              {bossImgError ? (
                <div className="flex h-full w-full items-center justify-center">
                  <Shield className="h-6 w-6 text-sky-400" />
                </div>
              ) : (
                <img
                  src={versusBoss.portraitUrl}
                  alt={versusBoss.name}
                  referrerPolicy="no-referrer"
                  onError={() => setBossImgError(true)}
                  className="h-full w-full object-cover object-top"
                />
              )}
            </div>
            <div>
              <p className="font-display text-lg font-bold text-white">{versusBoss.name}</p>
              <p data-testid="boss-hp-value" className="font-mono text-xs text-rose-300 tabular-nums">
                Boss HP: {bossHp}/{bossMaxHp} (-2 HP/câu đúng)
              </p>
            </div>
          </div>

          <div className="flex-1 min-w-[200px]">
            <div className="h-3 w-full overflow-hidden rounded-full border border-slate-800 bg-slate-950">
              <div className="h-full bg-rose-500 transition-all duration-300" style={{ width: `${bossPct}%` }} />
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-base font-bold text-sky-300 tabular-nums">
            <Clock className="h-4 w-4" />
            {timeLeft.toFixed(1)}s
          </div>
        </section>

        {/* Question Prompt */}
        <section className="rounded-xl border border-slate-800 bg-[#0d1526]/95 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pb-2 border-b border-slate-800/80">
            <span>
              {lessonMeta ? `Bài ${lessonMeta.number}: ${lessonMeta.title}` : 'Tổng hợp HK1'}
              {currentQuestion.source ? ` · ${currentQuestion.source}` : ''}
            </span>
            <span className="text-amber-300 font-medium">{getDifficultyLabel(currentQuestion.difficulty)}</span>
          </div>
          <div className="mt-3 text-lg font-medium text-white leading-relaxed">
            <MathText text={currentQuestion.question} />
          </div>

          {roundBanner && (
            <div className="mt-3 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2 text-sm font-semibold text-emerald-200">
              {roundBanner}
            </div>
          )}
        </section>

        {/* Split P1 vs P2 Control Lanes */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Player 1 Lane */}
          <div className="flex flex-col gap-3 rounded-xl border border-emerald-500/35 bg-[#0d1526]/95 p-4">
            <div className="space-y-2 border-b border-slate-800 pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-emerald-300">
                    Người chơi 1 (Phím 1-4)
                  </h2>
                  <p className="text-xs text-slate-400 tabular-nums">
                    HP: {p1Hp}/{PLAYER_MAX_HP} {p1Locked ? '· Đang bị khóa lượt' : ''}
                  </p>
                </div>
                <span data-testid="p1-score" className="font-mono text-xl font-bold text-white tabular-nums">
                  {p1Score} đ
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className="h-full bg-emerald-500 transition-all duration-200"
                  style={{ width: `${Math.max(0, Math.min(100, (p1Hp / PLAYER_MAX_HP) * 100))}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {currentQuestion.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={phase !== 'answering' || p1Locked}
                  onClick={() => handlePlayerAnswer(1, idx)}
                  className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/80 px-3.5 py-3 text-left text-sm text-slate-100 transition-colors hover:border-emerald-400 disabled:opacity-45"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-emerald-500/40 bg-emerald-950/50 font-mono text-xs font-bold text-emerald-300">
                    {idx + 1}
                  </span>
                  <MathText text={opt} />
                </button>
              ))}
            </div>
          </div>

          {/* Player 2 Lane */}
          <div className="flex flex-col gap-3 rounded-xl border border-amber-500/35 bg-[#0d1526]/95 p-4">
            <div className="space-y-2 border-b border-slate-800 pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-amber-300">
                    Người chơi 2 (Phím A-S-D-F)
                  </h2>
                  <p className="text-xs text-slate-400 tabular-nums">
                    HP: {p2Hp}/{PLAYER_MAX_HP} {p2Locked ? '· Đang bị khóa lượt' : ''}
                  </p>
                </div>
                <span data-testid="p2-score" className="font-mono text-xl font-bold text-white tabular-nums">
                  {p2Score} đ
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className="h-full bg-amber-500 transition-all duration-200"
                  style={{ width: `${Math.max(0, Math.min(100, (p2Hp / PLAYER_MAX_HP) * 100))}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {currentQuestion.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={phase !== 'answering' || p2Locked}
                  onClick={() => handlePlayerAnswer(2, idx)}
                  className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/80 px-3.5 py-3 text-left text-sm text-slate-100 transition-colors hover:border-amber-400 disabled:opacity-45"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-amber-500/40 bg-amber-950/50 font-mono text-xs font-bold text-amber-300">
                    {P2_KEY_LABELS[idx]}
                  </span>
                  <MathText text={opt} />
                </button>
              ))}
            </div>
          </div>
        </section>

        {phase === 'solution_review' && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-rose-200">
                Chưa ai ghi điểm! Đáp án đúng là phương án {currentQuestion.correctIndex + 1} (Đã lưu sổ tay câu sai)
              </p>
              <button
                type="button"
                onClick={nextQuestion}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                Sang câu tiếp theo
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 text-sm text-slate-200">
              <MathText text={currentQuestion.explanation} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
