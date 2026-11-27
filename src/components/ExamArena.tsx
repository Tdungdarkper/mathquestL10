import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCheck2,
  Flag,
  ImagePlus,
  Loader2,
  Pause,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { generateStructuredExamPaper } from '../data/examBank';
import {
  PART1_MCQ_POINTS,
  PART2_TF_MAX_POINTS,
  PART3_SA_POINTS,
  getDifficultyLabel,
  gradeStructuredExam,
} from '../game/rules';
import type {
  BattleMetrics,
  EssayAiGradeResult,
  EssaySubmissionItem,
  ExamPartKind,
  ExamTerm,
  MathQuestion,
  StructuredExamPaper,
} from '../types/game';
import { captureVideoFrameToDataUrl, compressImageFileToDataUrl } from '../utils/imageCapture';
import { soundEngine } from '../utils/sound';
import { MathText } from './MathText';

interface ExamArenaProps {
  examTerm: ExamTerm;
  examCatalogId?: string | null;
  customPaper: StructuredExamPaper | null;
  customQuestions: readonly MathQuestion[];
  paused: boolean;
  muted: boolean;
  forceFinishSignal: number;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onFinish: (metrics: BattleMetrics) => void;
}

interface NavPosition {
  part: ExamPartKind;
  index: number;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function ExamArena({
  examTerm,
  examCatalogId = null,
  customPaper,
  customQuestions,
  paused,
  muted,
  forceFinishSignal,
  onTogglePause,
  onToggleMute,
  onFinish,
}: ExamArenaProps) {
  const paper = useMemo<StructuredExamPaper>(() => {
    if (customPaper) return customPaper;
    return generateStructuredExamPaper({
      term: examTerm,
      examCatalogId,
      customQuestions,
    });
  }, [customPaper, examTerm, examCatalogId, customQuestions]);

  const totalDuration = Math.max(60, paper.durationMinutes * 60);
  const [timeRemaining, setTimeRemaining] = useState(totalDuration);
  const [activePos, setActivePos] = useState<NavPosition>(() => {
    if (paper.part1Mcq.length > 0) return { part: 'part1', index: 0 };
    if (paper.part2TrueFalse.length > 0) return { part: 'part2', index: 0 };
    if (paper.part3ShortAnswer.length > 0) return { part: 'part3', index: 0 };
    return { part: 'part4', index: 0 };
  });

  // Student responses across all 4 parts
  const [part1Answers, setPart1Answers] = useState<(number | null)[]>(() =>
    Array.from({ length: paper.part1Mcq.length }, () => null)
  );
  const [part2Answers, setPart2Answers] = useState<
    [boolean | null, boolean | null, boolean | null, boolean | null][]
  >(() => Array.from({ length: paper.part2TrueFalse.length }, () => [null, null, null, null]));
  const [part3Answers, setPart3Answers] = useState<string[]>(() =>
    Array.from({ length: paper.part3ShortAnswer.length }, () => '')
  );
  const [essaySubmissions, setEssaySubmissions] = useState<EssaySubmissionItem[]>(() =>
    Array.from({ length: paper.part4Essay.length }, () => ({
      imageDataUrl: null,
      typedNotes: '',
    }))
  );
  const [flaggedKeys, setFlaggedKeys] = useState<Record<string, boolean>>({});

  // Camera & AI grading states
  const [cameraOpenForIdx, setCameraOpenForIdx] = useState<number | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [gradingProgress, setGradingProgress] = useState<{
    active: boolean;
    completed: number;
    total: number;
  }>({ active: false, completed: 0, total: 0 });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const finishedRef = useRef(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpenForIdx(null);
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const openCameraForEssay = async (essayIdx: number) => {
    setCameraError(null);
    setUploadError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Trình duyệt không hỗ trợ mở camera trực tiếp. Hãy dùng nút "Tải ảnh bài làm".'
      );
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpenForIdx(essayIdx);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 40);
    } catch {
      setCameraError(
        'Không thể truy cập camera (chưa cấp quyền hoặc thiết bị không có webcam). Hãy dùng nút "Tải ảnh bài làm".'
      );
    }
  };

  const handleCaptureFromCamera = (essayIdx: number) => {
    if (!videoRef.current) return;
    try {
      const dataUrl = captureVideoFrameToDataUrl(videoRef.current);
      setEssaySubmissions((prev) => {
        const next = [...prev];
        next[essayIdx] = { ...next[essayIdx], imageDataUrl: dataUrl };
        return next;
      });
      soundEngine.playClick();
      stopCamera();
    } catch (err) {
      setCameraError(err instanceof Error ? err.message : 'Không chụp được ảnh từ camera.');
    }
  };

  const handleUploadEssayPhoto = async (
    essayIdx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    setCameraError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setEssaySubmissions((prev) => {
        const next = [...prev];
        next[essayIdx] = { ...next[essayIdx], imageDataUrl: compressed };
        return next;
      });
      soundEngine.playClick();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Không thể đọc ảnh bài làm.');
    }
  };

  // Ordered flat list of all questions across 4 parts for Prev/Next navigation
  const orderedPositions = useMemo<NavPosition[]>(() => {
    const list: NavPosition[] = [];
    paper.part1Mcq.forEach((_, i) => list.push({ part: 'part1', index: i }));
    paper.part2TrueFalse.forEach((_, i) => list.push({ part: 'part2', index: i }));
    paper.part3ShortAnswer.forEach((_, i) => list.push({ part: 'part3', index: i }));
    paper.part4Essay.forEach((_, i) => list.push({ part: 'part4', index: i }));
    return list;
  }, [paper]);

  const currentFlatIndex = orderedPositions.findIndex(
    (p) => p.part === activePos.part && p.index === activePos.index
  );

  const isPositionAnswered = useCallback(
    (pos: NavPosition): boolean => {
      if (pos.part === 'part1') return part1Answers[pos.index] !== null;
      if (pos.part === 'part2') {
        const row = part2Answers[pos.index];
        return Boolean(row && row.every((v) => v !== null));
      }
      if (pos.part === 'part3') return (part3Answers[pos.index] ?? '').trim().length > 0;
      const sub = essaySubmissions[pos.index];
      return Boolean(sub && (sub.imageDataUrl || sub.typedNotes.trim().length > 0));
    },
    [part1Answers, part2Answers, part3Answers, essaySubmissions]
  );

  const answeredTotal = orderedPositions.filter((p) => isPositionAnswered(p)).length;

  const submitExam = useCallback(async () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    stopCamera();

    // Grade submitted Part IV essay questions using Gemini Vision API
    const submittedEssayIndices = paper.part4Essay
      .map((_, idx) => idx)
      .filter((idx) => {
        const s = essaySubmissions[idx];
        return Boolean(s && (s.imageDataUrl || s.typedNotes.trim()));
      });

    if (submittedEssayIndices.length > 0) {
      setGradingProgress({ active: true, completed: 0, total: submittedEssayIndices.length });
    }

    const essayResults: EssayAiGradeResult[] = await Promise.all(
      paper.part4Essay.map(async (q, idx): Promise<EssayAiGradeResult> => {
        const sub = essaySubmissions[idx] ?? { imageDataUrl: null, typedNotes: '' };
        const hasWork = Boolean(sub.imageDataUrl || sub.typedNotes.trim());
        if (!hasWork) {
          return {
            questionId: q.id,
            questionNumber: idx + 1,
            maxPoints: q.maxPoints,
            score: 0,
            status: 'unanswered',
            feedback: 'Bạn chưa chụp ảnh hoặc nhập bài làm cho câu tự luận này.',
            stepBreakdown: [],
          };
        }

        try {
          const resp = await fetch('/api/grade-essay', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              questionPrompt: q.prompt,
              officialSolution: q.solution,
              rubric: q.rubric ?? '',
              maxPoints: q.maxPoints,
              imageDataUrl: sub.imageDataUrl ?? '',
              typedNotes: sub.typedNotes,
            }),
          });
          const data = (await resp.json()) as {
            ok?: boolean;
            error?: string;
            grade?: {
              score: number;
              maxPoints: number;
              detectedWork: string;
              feedback: string;
              stepBreakdown: string[];
            };
          };

          setGradingProgress((prev) => ({
            ...prev,
            completed: prev.completed + 1,
          }));

          if (!resp.ok || !data.ok || !data.grade) {
            return {
              questionId: q.id,
              questionNumber: idx + 1,
              maxPoints: q.maxPoints,
              score: 0,
              status: 'error',
              feedback: data.error ?? 'AI không thể chấm câu tự luận này.',
              stepBreakdown: [],
              errorMessage: data.error ?? 'Lỗi kết nối AI chấm bài.',
            };
          }

          return {
            questionId: q.id,
            questionNumber: idx + 1,
            maxPoints: q.maxPoints,
            score: data.grade.score,
            status: 'graded',
            detectedWork: data.grade.detectedWork,
            feedback: data.grade.feedback,
            stepBreakdown: data.grade.stepBreakdown,
          };
        } catch {
          setGradingProgress((prev) => ({
            ...prev,
            completed: prev.completed + 1,
          }));
          return {
            questionId: q.id,
            questionNumber: idx + 1,
            maxPoints: q.maxPoints,
            score: 0,
            status: 'error',
            feedback: 'Không thể kết nối máy chủ AI chấm bài.',
            stepBreakdown: [],
            errorMessage: 'Không thể kết nối máy chủ AI chấm bài.',
          };
        }
      })
    );

    setGradingProgress({ active: false, completed: 0, total: 0 });

    const summary = gradeStructuredExam({
      paper,
      part1Answers,
      part2Answers,
      part3Answers,
      essaySubmissions,
      essayAiResults: essayResults,
    });

    if (summary.totalScore10 >= 5) {
      soundEngine.playVictoryFanfare();
    } else {
      soundEngine.playDefeatSting();
    }

    const elapsed = Math.max(1, totalDuration - timeRemaining);
    onFinish({
      victory: summary.totalScore10 >= 5,
      mode: 'exam',
      bossName: paper.title,
      bossHpRemaining: 0,
      bossMaxHp: orderedPositions.length,
      playerHpRemaining: 100,
      questionsAnswered: orderedPositions.length - summary.totalUnansweredQuestions,
      correctCount: summary.totalCorrectQuestions,
      wrongCount: summary.totalWrongQuestions,
      unansweredCount: summary.totalUnansweredQuestions,
      examScore10: summary.totalScore10,
      examTermLabel: paper.title,
      structuredExamSummary: summary,
      wrongHistory: [],
      maxCombo: 0,
      totalDamageDealt: summary.totalCorrectQuestions,
      elapsedSeconds: elapsed,
      stagesCleared: summary.totalScore10 >= 5 ? 1 : 0,
      totalStages: 1,
    });
  }, [
    stopCamera,
    paper,
    essaySubmissions,
    part1Answers,
    part2Answers,
    part3Answers,
    totalDuration,
    timeRemaining,
    orderedPositions.length,
    onFinish,
  ]);

  // Support early finish from Pause modal
  useEffect(() => {
    if (forceFinishSignal > 0 && !finishedRef.current) {
      void submitExam();
    }
  }, [forceFinishSignal, submitExam]);

  // Countdown clock
  useEffect(() => {
    if (paused || finishedRef.current || gradingProgress.active) return;
    const timer = window.setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paused, gradingProgress.active]);

  useEffect(() => {
    if (timeRemaining <= 0 && !finishedRef.current && !paused) {
      void submitExam();
    }
  }, [timeRemaining, paused, submitExam]);

  // Keyboard shortcuts (disabled while typing inside INPUT/TEXTAREA)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = targetTag === 'INPUT' || targetTag === 'TEXTAREA';

      if (e.key === 'Escape') {
        e.preventDefault();
        onTogglePause();
        return;
      }
      if (isTyping || paused || gradingProgress.active) return;

      if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        onTogglePause();
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        onToggleMute();
        return;
      }
      if (e.key === 'ArrowLeft' && currentFlatIndex > 0) {
        e.preventDefault();
        setActivePos(orderedPositions[currentFlatIndex - 1]);
        return;
      }
      if (e.key === 'ArrowRight' && currentFlatIndex < orderedPositions.length - 1) {
        e.preventDefault();
        setActivePos(orderedPositions[currentFlatIndex + 1]);
        return;
      }

      if (activePos.part === 'part1') {
        const numIdx = ['1', '2', '3', '4'].indexOf(e.key);
        const letterIdx = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
        const pick = numIdx !== -1 ? numIdx : letterIdx;
        if (pick !== -1) {
          e.preventDefault();
          soundEngine.playClick();
          setPart1Answers((prev) => {
            const next = [...prev];
            next[activePos.index] = pick;
            return next;
          });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    paused,
    gradingProgress.active,
    activePos,
    currentFlatIndex,
    orderedPositions,
    onTogglePause,
    onToggleMute,
  ]);

  const activeKey = `${activePos.part}-${activePos.index}`;
  const isFlagged = Boolean(flaggedKeys[activeKey]);

  const jumpToPart = (part: ExamPartKind) => {
    stopCamera();
    setActivePos({ part, index: 0 });
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#080d17] text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5">
        {/* Top Exam Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h1 className="font-display text-lg font-bold text-amber-300 sm:text-xl">
              {paper.title} · Toán 10
            </h1>
            <p className="text-xs text-slate-400 tabular-nums">
              Đã làm: {answeredTotal}/{orderedPositions.length} câu · Thời gian {paper.durationMinutes} phút
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              data-testid="exam-clock"
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
                timeRemaining <= 180
                  ? 'border-rose-500/70 bg-rose-950/40 text-rose-200'
                  : 'border-slate-700 bg-slate-900 text-sky-300'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatClock(timeRemaining)}
            </div>

            <button
              type="button"
              disabled={gradingProgress.active}
              onClick={() => void submitExam()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-amber-500 px-4 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50 whitespace-nowrap"
            >
              <FileCheck2 className="h-4 w-4" />
              Nộp bài thi
            </button>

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
              Tạm dừng
            </button>
          </div>
        </header>

        {/* 4-Part Section Tabs */}
        <nav aria-label="Các phần của đề thi" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {paper.part1Mcq.length > 0 && (
            <button
              type="button"
              onClick={() => jumpToPart('part1')}
              className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                activePos.part === 'part1'
                  ? 'border-sky-400 bg-sky-500/15 text-white'
                  : 'border-slate-800 bg-[#0d1526]/90 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="font-bold text-sky-300">Phần I · Trắc nghiệm</span>
              <span className="mt-0.5 block text-slate-400 tabular-nums">
                {part1Answers.filter((a) => a !== null).length}/{paper.part1Mcq.length} câu ({paper.part1Mcq.length * PART1_MCQ_POINTS} đ)
              </span>
            </button>
          )}
          {paper.part2TrueFalse.length > 0 && (
            <button
              type="button"
              onClick={() => jumpToPart('part2')}
              className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                activePos.part === 'part2'
                  ? 'border-emerald-400 bg-emerald-500/15 text-white'
                  : 'border-slate-800 bg-[#0d1526]/90 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="font-bold text-emerald-300">Phần II · Đúng / Sai</span>
              <span className="mt-0.5 block text-slate-400 tabular-nums">
                {part2Answers.filter((r) => r.every((v) => v !== null)).length}/{paper.part2TrueFalse.length} câu ({paper.part2TrueFalse.length * PART2_TF_MAX_POINTS} đ)
              </span>
            </button>
          )}
          {paper.part3ShortAnswer.length > 0 && (
            <button
              type="button"
              onClick={() => jumpToPart('part3')}
              className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                activePos.part === 'part3'
                  ? 'border-amber-400 bg-amber-500/15 text-white'
                  : 'border-slate-800 bg-[#0d1526]/90 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="font-bold text-amber-300">Phần III · Trả lời ngắn</span>
              <span className="mt-0.5 block text-slate-400 tabular-nums">
                {part3Answers.filter((s) => s.trim().length > 0).length}/{paper.part3ShortAnswer.length} câu ({paper.part3ShortAnswer.length * PART3_SA_POINTS} đ)
              </span>
            </button>
          )}
          {paper.part4Essay.length > 0 && (
            <button
              type="button"
              onClick={() => jumpToPart('part4')}
              className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                activePos.part === 'part4'
                  ? 'border-rose-400 bg-rose-500/15 text-white'
                  : 'border-slate-800 bg-[#0d1526]/90 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="font-bold text-rose-300">Phần IV · Tự luận (AI)</span>
              <span className="mt-0.5 block text-slate-400 tabular-nums">
                {essaySubmissions.filter((s) => s.imageDataUrl || s.typedNotes.trim()).length}/{paper.part4Essay.length} câu ({paper.part4Essay.reduce((acc, q) => acc + q.maxPoints, 0)} đ)
              </span>
            </button>
          )}
        </nav>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left 8 Cols: Active Question Card */}
          <main className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0d1526]/95 p-5 sm:p-6 lg:col-span-8">
            <div>
              {/* Question Top Metadata */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 text-xs text-slate-400">
                <span className="font-semibold text-slate-200 tabular-nums">
                  {activePos.part === 'part1' &&
                    `Phần I · Câu ${activePos.index + 1}/${paper.part1Mcq.length} (${PART1_MCQ_POINTS} đ)`}
                  {activePos.part === 'part2' &&
                    `Phần II · Câu ${activePos.index + 1}/${paper.part2TrueFalse.length} (Tối đa ${PART2_TF_MAX_POINTS} đ)`}
                  {activePos.part === 'part3' &&
                    `Phần III · Câu ${activePos.index + 1}/${paper.part3ShortAnswer.length} (${PART3_SA_POINTS} đ)`}
                  {activePos.part === 'part4' &&
                    `Phần IV · Câu ${activePos.index + 1}/${paper.part4Essay.length} (${paper.part4Essay[activePos.index]?.maxPoints ?? 0.5} đ · AI chấm)`}
                </span>

                <div className="flex items-center gap-3">
                  {activePos.part === 'part1' && paper.part1Mcq[activePos.index] && (
                    <span className="font-medium text-amber-300">
                      {getDifficultyLabel(paper.part1Mcq[activePos.index].difficulty)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setFlaggedKeys((prev) => ({ ...prev, [activeKey]: !prev[activeKey] }))
                    }
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      isFlagged
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Flag className="h-3 w-3" />
                    {isFlagged ? 'Đã đánh dấu' : 'Đánh dấu'}
                  </button>
                </div>
              </div>

              {/* PART I: MCQ 4 OPTIONS */}
              {activePos.part === 'part1' && paper.part1Mcq[activePos.index] && (
                <div>
                  <div
                    data-testid="exam-question-prompt"
                    className="mt-5 text-lg font-medium leading-relaxed text-white sm:text-xl"
                  >
                    <MathText text={paper.part1Mcq[activePos.index].question} />
                  </div>
                  <div className="mt-6 grid grid-cols-1 gap-3">
                    {paper.part1Mcq[activePos.index].options.map((opt, idx) => {
                      const active = part1Answers[activePos.index] === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setPart1Answers((prev) => {
                              const next = [...prev];
                              next[activePos.index] = idx;
                              return next;
                            });
                          }}
                          className={`flex items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                            active
                              ? 'border-amber-400 bg-amber-500/15 text-white'
                              : 'border-slate-700/90 bg-slate-900/75 text-slate-100 hover:border-slate-500 hover:bg-slate-800/80'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-sm font-bold ${
                              active
                                ? 'border-amber-400 bg-amber-500 text-slate-950'
                                : 'border-slate-700 bg-slate-950 text-amber-300'
                            }`}
                          >
                            {OPTION_LETTERS[idx]}
                          </span>
                          <span className="text-base leading-snug">
                            <MathText text={opt} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* PART II: TRUE / FALSE (a, b, c, d) */}
              {activePos.part === 'part2' && paper.part2TrueFalse[activePos.index] && (
                <div>
                  <div
                    data-testid="exam-question-prompt"
                    className="mt-5 text-lg font-medium leading-relaxed text-white"
                  >
                    <MathText text={paper.part2TrueFalse[activePos.index].prompt} />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Chọn Đúng hoặc Sai cho từng ý a, b, c, d (Đúng 1 ý: 0.1đ · 2 ý: 0.2đ · 3 ý: 0.3đ · 4 ý: 0.5đ).
                  </p>

                  <div className="mt-4 space-y-3">
                    {paper.part2TrueFalse[activePos.index].statements.map((stmt, sIdx) => {
                      const val = part2Answers[activePos.index]?.[sIdx] ?? null;
                      return (
                        <div
                          key={stmt.label}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 sm:flex-row sm:items-center"
                        >
                          <div className="text-sm leading-relaxed text-slate-100 sm:text-base">
                            <span className="mr-2 font-mono font-bold text-emerald-300">
                              {stmt.label})
                            </span>
                            <MathText text={stmt.text} />
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                setPart2Answers((prev) => {
                                  const next = prev.map((r) => [...r]) as [
                                    boolean | null,
                                    boolean | null,
                                    boolean | null,
                                    boolean | null,
                                  ][];
                                  next[activePos.index][sIdx] = true;
                                  return next;
                                });
                              }}
                              className={`rounded-lg border px-4 py-2 text-xs font-bold transition-colors ${
                                val === true
                                  ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-emerald-500/60'
                              }`}
                            >
                              Đúng
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                setPart2Answers((prev) => {
                                  const next = prev.map((r) => [...r]) as [
                                    boolean | null,
                                    boolean | null,
                                    boolean | null,
                                    boolean | null,
                                  ][];
                                  next[activePos.index][sIdx] = false;
                                  return next;
                                });
                              }}
                              className={`rounded-lg border px-4 py-2 text-xs font-bold transition-colors ${
                                val === false
                                  ? 'border-rose-400 bg-rose-500 text-white'
                                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-rose-500/60'
                              }`}
                            >
                              Sai
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* PART III: SHORT ANSWER */}
              {activePos.part === 'part3' && paper.part3ShortAnswer[activePos.index] && (
                <div>
                  <div
                    data-testid="exam-question-prompt"
                    className="mt-5 text-lg font-medium leading-relaxed text-white sm:text-xl"
                  >
                    <MathText text={paper.part3ShortAnswer[activePos.index].prompt} />
                  </div>

                  <div className="mt-6 rounded-xl border border-amber-500/30 bg-slate-900/70 p-4">
                    <label
                      htmlFor={`short-answer-${activePos.index}`}
                      className="block text-xs font-semibold text-amber-300"
                    >
                      Nhập đáp số trả lời ngắn:
                    </label>
                    <input
                      id={`short-answer-${activePos.index}`}
                      data-testid="short-answer-input"
                      type="text"
                      value={part3Answers[activePos.index] ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPart3Answers((prev) => {
                          const next = [...prev];
                          next[activePos.index] = val;
                          return next;
                        });
                      }}
                      placeholder="Ví dụ: 10, -5, 1.5 hoặc 3/2"
                      className="mt-2 w-full rounded-lg border border-slate-700 bg-[#080d17] px-4 py-3 font-mono text-lg font-bold text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    <p className="mt-2 text-xs text-slate-400">
                      {paper.part3ShortAnswer[activePos.index].unitHint ??
                        'Có thể nhập số nguyên, số thập phân (dùng dấu chấm hoặc phẩy) hoặc phân số dạng a/b.'}
                    </p>
                  </div>
                </div>
              )}

              {/* PART IV: ESSAY WITH PHOTO CAPTURE & AI GRADING */}
              {activePos.part === 'part4' && paper.part4Essay[activePos.index] && (
                <div>
                  <div
                    data-testid="exam-question-prompt"
                    className="mt-5 text-lg font-medium leading-relaxed text-white"
                  >
                    <MathText text={paper.part4Essay[activePos.index].prompt} />
                  </div>

                  <div className="mt-5 space-y-4 rounded-xl border border-rose-500/30 bg-slate-900/65 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-rose-300">
                          Nộp ảnh bài làm viết tay để AI chấm điểm
                        </p>
                        <p className="text-xs text-slate-400">
                          Chụp rõ toàn bộ các bước giải trên giấy hoặc tải ảnh lên.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void openCameraForEssay(activePos.index)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
                        >
                          <Camera className="h-4 w-4" />
                          Mở Camera chụp
                        </button>

                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400">
                          <ImagePlus className="h-4 w-4" />
                          Tải ảnh bài làm
                          <input
                            data-testid="essay-photo-input"
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={(e) => void handleUploadEssayPhoto(activePos.index, e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {cameraError && (
                      <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
                        {cameraError}
                      </div>
                    )}
                    {uploadError && (
                      <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
                        {uploadError}
                      </div>
                    )}

                    {/* Live Camera Viewfinder */}
                    {cameraOpenForIdx === activePos.index && (
                      <div className="space-y-2 rounded-lg border border-sky-500/40 bg-slate-950 p-3">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="max-h-64 w-full rounded-md bg-black object-contain"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={stopCamera}
                            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                          >
                            Đóng Camera
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCaptureFromCamera(activePos.index)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                          >
                            <Camera className="h-3.5 w-3.5" />
                            Chụp ảnh ngay
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Photo Preview */}
                    {essaySubmissions[activePos.index]?.imageDataUrl && (
                      <div className="relative rounded-lg border border-emerald-500/40 bg-slate-950 p-2.5">
                        <div className="mb-2 flex items-center justify-between text-xs text-emerald-300">
                          <span>Đã đính kèm ảnh bài làm câu {activePos.index + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEssaySubmissions((prev) => {
                                const next = [...prev];
                                next[activePos.index] = {
                                  ...next[activePos.index],
                                  imageDataUrl: null,
                                };
                                return next;
                              })
                            }
                            className="inline-flex items-center gap-1 text-rose-300 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Xóa ảnh
                          </button>
                        </div>
                        <img
                          src={essaySubmissions[activePos.index].imageDataUrl ?? ''}
                          alt={`Bài làm tự luận câu ${activePos.index + 1}`}
                          className="max-h-60 w-full rounded object-contain bg-white/5"
                        />
                      </div>
                    )}

                    {/* Optional typed math notes */}
                    <div>
                      <label
                        htmlFor={`essay-notes-${activePos.index}`}
                        className="block text-xs font-medium text-slate-300"
                      >
                        Ghi chú / Tóm tắt lời giải (tùy chọn nếu gửi kèm hoặc không chụp ảnh):
                      </label>
                      <textarea
                        id={`essay-notes-${activePos.index}`}
                        data-testid="essay-notes-input"
                        rows={3}
                        value={essaySubmissions[activePos.index]?.typedNotes ?? ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEssaySubmissions((prev) => {
                            const next = [...prev];
                            next[activePos.index] = { ...next[activePos.index], typedNotes: val };
                            return next;
                          });
                        }}
                        placeholder="Ví dụ: Em đặt điều kiện x >= 2 rồi bình phương hai vế..."
                        className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#080d17] p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-rose-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Prev / Next Navigation Footer */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
              <button
                type="button"
                disabled={currentFlatIndex <= 0}
                onClick={() => {
                  if (currentFlatIndex > 0) {
                    stopCamera();
                    setActivePos(orderedPositions[currentFlatIndex - 1]);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Câu trước
              </button>

              <button
                type="button"
                disabled={currentFlatIndex >= orderedPositions.length - 1}
                onClick={() => {
                  if (currentFlatIndex < orderedPositions.length - 1) {
                    stopCamera();
                    setActivePos(orderedPositions[currentFlatIndex + 1]);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-40"
              >
                Câu tiếp
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </main>

          {/* Right 4 Cols: Grouped 4-Part Question Navigator */}
          <aside className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0d1526]/95 p-5 lg:col-span-4">
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-sm font-bold text-slate-200">
                  Bảng câu hỏi ({answeredTotal}/{orderedPositions.length})
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Chọn ô số để chuyển nhanh giữa 4 phần thi.
                </p>
              </div>

              {(
                [
                  { part: 'part1' as ExamPartKind, title: 'Phần I · Trắc nghiệm', len: paper.part1Mcq.length },
                  { part: 'part2' as ExamPartKind, title: 'Phần II · Đúng / Sai', len: paper.part2TrueFalse.length },
                  { part: 'part3' as ExamPartKind, title: 'Phần III · Trả lời ngắn', len: paper.part3ShortAnswer.length },
                  { part: 'part4' as ExamPartKind, title: 'Phần IV · Tự luận', len: paper.part4Essay.length },
                ] as const
              )
                .filter((g) => g.len > 0)
                .map((group) => (
                  <div key={group.part}>
                    <p className="mb-1.5 text-xs font-semibold text-slate-300">{group.title}</p>
                    <div className="grid grid-cols-6 gap-1.5 tabular-nums">
                      {Array.from({ length: group.len }, (_, idx) => {
                        const pos: NavPosition = { part: group.part, index: idx };
                        const isCurrent =
                          activePos.part === group.part && activePos.index === idx;
                        const answered = isPositionAnswered(pos);
                        const flagged = Boolean(flaggedKeys[`${group.part}-${idx}`]);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              stopCamera();
                              setActivePos(pos);
                            }}
                            aria-label={`${group.title} câu ${idx + 1}`}
                            className={`relative flex h-9 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-colors ${
                              isCurrent
                                ? 'border-amber-400 bg-amber-500 text-slate-950'
                                : answered
                                ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200 hover:bg-emerald-900/50'
                                : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500'
                            }`}
                          >
                            {idx + 1}
                            {flagged && (
                              <span
                                aria-hidden="true"
                                className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>

            <div className="mt-6 space-y-2 border-t border-slate-800 pt-4 text-xs text-slate-400">
              <div className="flex items-center justify-between">
                <span>Đã làm</span>
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-300 tabular-nums">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {answeredTotal} câu
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Chưa hoàn thành</span>
                <span className="font-mono font-semibold text-slate-300 tabular-nums">
                  {orderedPositions.length - answeredTotal} câu
                </span>
              </div>
              <button
                type="button"
                disabled={gradingProgress.active}
                onClick={() => void submitExam()}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
              >
                <FileCheck2 className="h-4 w-4" />
                Nộp bài & Chấm điểm
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* AI Grading Progress Overlay */}
      {gradingProgress.active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
          role="status"
          aria-live="polite"
        >
          <div className="w-full max-w-md rounded-xl border border-amber-500/40 bg-[#0d1526] p-6 text-center shadow-2xl">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-amber-400" />
            <h2 className="mt-3 font-display text-lg font-bold text-white">
              AI đang chấm bài tự luận...
            </h2>
            <p className="mt-1.5 text-sm text-slate-300 tabular-nums">
              Đang phân tích ảnh bài làm và đối chiếu lời giải ({gradingProgress.completed}/{gradingProgress.total} câu).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
