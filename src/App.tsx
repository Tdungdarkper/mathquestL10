import { useCallback, useEffect, useMemo, useState } from 'react';
import { CustomJsonModal } from './components/CustomJsonModal';
import { ExamArena } from './components/ExamArena';
import { GameOverModal, PauseModal } from './components/GameModals';
import { SoloBattleArena } from './components/SoloBattleArena';
import { TitleScreen } from './components/TitleScreen';
import { VersusArena } from './components/VersusArena';
import { questionsData } from './data/questionsData';
import type {
  BattleMetrics,
  BossHpScale,
  ExamTerm,
  GameMode,
  GameState,
  MathQuestion,
  StructuredExamPaper,
} from './types/game';
import { soundEngine } from './utils/sound';

const CUSTOM_STORAGE_KEY = 'math_boss_arena_10_custom_questions_v1';
const CUSTOM_EXAMS_STORAGE_KEY = 'math_boss_arena_10_custom_exams_v1';
const LECTURES_COMPLETED_STORAGE_KEY = 'math_boss_arena_10_completed_lectures_v1';

function loadStoredCustomQuestions(): MathQuestion[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MathQuestion[]) : [];
  } catch {
    return [];
  }
}

function loadStoredCustomExams(): StructuredExamPaper[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_EXAMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StructuredExamPaper[]) : [];
  } catch {
    return [];
  }
}

function loadCompletedLectures(): string[] {
  try {
    const raw = window.localStorage.getItem(LECTURES_COMPLETED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'playing';
      }
    }
    return 'title';
  });

  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('admin') === '1';
    }
    return false;
  });

  const [selectedMode, setSelectedMode] = useState<GameMode>('practice');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('ch1');
  const [selectedLessonId, setSelectedLessonId] = useState<string | 'all'>('all');
  const [bossHpScale, setBossHpScale] = useState<BossHpScale>('standard');
  const [selectedExamTerm, setSelectedExamTerm] = useState<ExamTerm>('ck1');
  const [selectedExamCatalogId, setSelectedExamCatalogId] = useState<string | null>('ck1-01');
  const [selectedCustomExamId, setSelectedCustomExamId] = useState<string | null>(null);

  const [customQuestions, setCustomQuestions] = useState<MathQuestion[]>(() =>
    loadStoredCustomQuestions()
  );
  const [customExams, setCustomExams] = useState<StructuredExamPaper[]>(() =>
    loadStoredCustomExams()
  );
  const [completedLectureIds, setCompletedLectureIds] = useState<string[]>(() =>
    loadCompletedLectures()
  );
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [sessionId, setSessionId] = useState(1);
  const [forceFinishSignal, setForceFinishSignal] = useState(0);
  const [lastMetrics, setLastMetrics] = useState<BattleMetrics | null>(null);

  const allQuestions = useMemo(
    () => [...questionsData, ...customQuestions],
    [customQuestions]
  );

  const activeCustomExam = useMemo(
    () =>
      selectedCustomExamId
        ? customExams.find((e) => e.id === selectedCustomExamId) ?? null
        : null,
    [customExams, selectedCustomExamId]
  );

  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  // Secret Admin shortcut (Ctrl+Shift+J) or ?admin=1 opens the hidden Admin exam portal
  useEffect(() => {
    const onAdminKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setIsAdmin(true);
        setJsonModalOpen(true);
      }
    };
    window.addEventListener('keydown', onAdminKey);
    return () => window.removeEventListener('keydown', onAdminKey);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleStartGame = useCallback(() => {
    if (selectedMode === 'lectures') return;
    soundEngine.playClick();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setLastMetrics(null);
    setForceFinishSignal(0);
    setSessionId((s) => s + 1);
    setGameState('playing');
  }, [selectedMode]);

  useEffect(() => {
    if (gameState !== 'title' || jsonModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && selectedMode !== 'lectures') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
        e.preventDefault();
        handleStartGame();
      } else if (e.key.toLowerCase() === 'm') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'TEXTAREA' || tag === 'INPUT') return;
        e.preventDefault();
        handleToggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, jsonModalOpen, selectedMode, handleStartGame, handleToggleMute]);

  const handleImportCustom = (imported: MathQuestion[], replaceExisting: boolean) => {
    const nextCustom = replaceExisting ? imported : [...customQuestions, ...imported];
    setCustomQuestions(nextCustom);
    try {
      window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(nextCustom));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleResetCustom = () => {
    setCustomQuestions([]);
    try {
      window.localStorage.removeItem(CUSTOM_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const persistCustomExams = (next: StructuredExamPaper[]) => {
    setCustomExams(next);
    try {
      window.localStorage.setItem(CUSTOM_EXAMS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSaveCustomExam = (paper: StructuredExamPaper, launchImmediately: boolean) => {
    const next = [paper, ...customExams.filter((e) => e.id !== paper.id)];
    persistCustomExams(next);
    setSelectedExamCatalogId(null);
    setSelectedCustomExamId(paper.id);
    setSelectedMode('exam');
    if (launchImmediately) {
      setJsonModalOpen(false);
      setLastMetrics(null);
      setForceFinishSignal(0);
      setSessionId((s) => s + 1);
      setGameState('playing');
    }
  };

  const handleDeleteCustomExam = (examId: string) => {
    const next = customExams.filter((e) => e.id !== examId);
    persistCustomExams(next);
    if (selectedCustomExamId === examId) {
      setSelectedCustomExamId(null);
      setSelectedExamCatalogId(`${selectedExamTerm}-01`);
    }
  };

  const handleLaunchCustomExam = (examId: string) => {
    setSelectedExamCatalogId(null);
    setSelectedCustomExamId(examId);
    setSelectedMode('exam');
    setJsonModalOpen(false);
    setLastMetrics(null);
    setForceFinishSignal(0);
    setSessionId((s) => s + 1);
    setGameState('playing');
  };

  const handleToggleLectureComplete = useCallback((lessonId: string) => {
    soundEngine.playClick();
    setCompletedLectureIds((prev) => {
      const next = prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId];
      try {
        window.localStorage.setItem(LECTURES_COMPLETED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const handlePracticeFromLecture = useCallback((chapterId: string, lessonId: string) => {
    soundEngine.playClick();
    setSelectedMode('practice');
    setSelectedChapterId(chapterId);
    setSelectedLessonId(lessonId);
    setLastMetrics(null);
    setForceFinishSignal(0);
    setSessionId((s) => s + 1);
    setGameState('playing');
  }, []);

  const handleGoToExamFromLecture = useCallback((term: ExamTerm) => {
    soundEngine.playClick();
    setSelectedCustomExamId(null);
    setSelectedExamTerm(term);
    setSelectedExamCatalogId(`${term}-01`);
    setSelectedMode('exam');
  }, []);

  const handleTogglePause = useCallback(() => {
    setGameState((prev) => {
      if (prev === 'playing') return 'paused';
      if (prev === 'paused') return 'playing';
      return prev;
    });
  }, []);

  const handleEndAndReview = useCallback(() => {
    setForceFinishSignal((n) => n + 1);
  }, []);

  const handleFinishBattle = useCallback((metrics: BattleMetrics) => {
    setLastMetrics(metrics);
    setGameState('gameover');
  }, []);

  const handleBackToTitle = useCallback(() => {
    setLastMetrics(null);
    setForceFinishSignal(0);
    setGameState('title');
  }, []);

  return (
    <>
      {gameState === 'title' && (
        <TitleScreen
          selectedMode={selectedMode}
          selectedChapterId={selectedChapterId}
          selectedLessonId={selectedLessonId}
          bossHpScale={bossHpScale}
          selectedExamTerm={selectedExamTerm}
          selectedExamCatalogId={selectedExamCatalogId}
          selectedCustomExamId={selectedCustomExamId}
          customExams={customExams}
          completedLectureIds={completedLectureIds}
          isAdmin={isAdmin}
          muted={muted}
          onSelectMode={(mode) => {
            soundEngine.playClick();
            setSelectedMode(mode);
          }}
          onSelectChapter={(chId) => {
            soundEngine.playClick();
            setSelectedChapterId(chId);
          }}
          onSelectLesson={(lessonId) => {
            soundEngine.playClick();
            setSelectedLessonId(lessonId);
          }}
          onSelectBossHpScale={(scale) => {
            soundEngine.playClick();
            setBossHpScale(scale);
          }}
          onSelectExamTerm={(term) => {
            soundEngine.playClick();
            setSelectedExamTerm(term);
          }}
          onSelectExamCatalogId={(catalogId) => {
            soundEngine.playClick();
            setSelectedExamCatalogId(catalogId);
          }}
          onSelectCustomExam={(examId) => {
            soundEngine.playClick();
            setSelectedCustomExamId(examId);
          }}
          onToggleLectureComplete={handleToggleLectureComplete}
          onPracticeFromLecture={handlePracticeFromLecture}
          onGoToExamFromLecture={handleGoToExamFromLecture}
          onOpenJsonModal={() => setJsonModalOpen(true)}
          onToggleMute={handleToggleMute}
          onStartGame={handleStartGame}
        />
      )}

      {(gameState === 'playing' || gameState === 'paused' || gameState === 'gameover') &&
        (selectedMode === 'exam' ? (
          <ExamArena
            key={sessionId}
            examTerm={selectedExamTerm}
            examCatalogId={selectedExamCatalogId}
            customPaper={activeCustomExam}
            customQuestions={customQuestions}
            paused={gameState !== 'playing'}
            muted={muted}
            forceFinishSignal={forceFinishSignal}
            onTogglePause={handleTogglePause}
            onToggleMute={handleToggleMute}
            onFinish={handleFinishBattle}
          />
        ) : selectedMode === 'versus' ? (
          <VersusArena
            key={sessionId}
            bossHpScale={bossHpScale}
            allQuestions={allQuestions}
            paused={gameState !== 'playing'}
            muted={muted}
            forceFinishSignal={forceFinishSignal}
            onTogglePause={handleTogglePause}
            onToggleMute={handleToggleMute}
            onFinish={handleFinishBattle}
          />
        ) : (
          <SoloBattleArena
            key={sessionId}
            mode={selectedMode === 'boss_rush' ? 'boss_rush' : 'practice'}
            chapterId={selectedChapterId}
            lessonId={selectedLessonId}
            bossHpScale={bossHpScale}
            allQuestions={allQuestions}
            paused={gameState !== 'playing'}
            muted={muted}
            forceFinishSignal={forceFinishSignal}
            onTogglePause={handleTogglePause}
            onToggleMute={handleToggleMute}
            onFinish={handleFinishBattle}
          />
        ))}

      <CustomJsonModal
        open={jsonModalOpen}
        customCount={customQuestions.length}
        totalCount={allQuestions.length}
        customExams={customExams}
        onClose={() => setJsonModalOpen(false)}
        onImport={handleImportCustom}
        onResetDefault={handleResetCustom}
        onSaveCustomExam={handleSaveCustomExam}
        onDeleteCustomExam={handleDeleteCustomExam}
        onLaunchCustomExam={handleLaunchCustomExam}
      />

      <PauseModal
        open={gameState === 'paused'}
        isExam={selectedMode === 'exam'}
        onResume={() => setGameState('playing')}
        onEndAndReview={handleEndAndReview}
        onRestart={handleStartGame}
        onBackToTitle={handleBackToTitle}
      />

      <GameOverModal
        metrics={gameState === 'gameover' ? lastMetrics : null}
        onPlayAgain={handleStartGame}
        onBackToTitle={handleBackToTitle}
      />
    </>
  );
}
