import { useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  ClipboardList,
  FileJson,
  Flame,
  Play,
  Search,
  Shield,
  Swords,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BOSS_RUSH_STAGES, CURRICULUM_CHAPTERS, TITLE_BG_IMAGE } from '../data/curriculum';
import { STANDARD_EXAM_DURATION_MINUTES, getExamPaperConfig } from '../data/examBank';
import { CATALOG_100_EXAMS, getExamCatalogEntryById } from '../data/examCatalog100';
import { BOSS_CORRECT_DAMAGE, getScaledBossHp } from '../game/rules';
import type { BossHpScale, ExamTerm, GameMode, StructuredExamPaper } from '../types/game';
import { LecturesView } from './LecturesView';

interface TitleScreenProps {
  selectedMode: GameMode;
  selectedChapterId: string;
  selectedLessonId: string | 'all';
  bossHpScale: BossHpScale;
  selectedExamTerm: ExamTerm;
  selectedExamCatalogId: string | null;
  selectedCustomExamId: string | null;
  customExams: StructuredExamPaper[];
  completedLectureIds: readonly string[];
  isAdmin: boolean;
  muted: boolean;
  onSelectMode: (mode: GameMode) => void;
  onSelectChapter: (chapterId: string) => void;
  onSelectLesson: (lessonId: string | 'all') => void;
  onSelectBossHpScale: (scale: BossHpScale) => void;
  onSelectExamTerm: (term: ExamTerm) => void;
  onSelectExamCatalogId: (catalogId: string | null) => void;
  onSelectCustomExam: (examId: string | null) => void;
  onToggleLectureComplete: (lessonId: string) => void;
  onPracticeFromLecture: (chapterId: string, lessonId: string) => void;
  onGoToExamFromLecture: (term: ExamTerm) => void;
  onOpenJsonModal: () => void;
  onToggleMute: () => void;
  onStartGame: () => void;
}

type ExamCatalogFilter = 'all' | ExamTerm;

export function TitleScreen({
  selectedMode,
  selectedChapterId,
  selectedLessonId,
  bossHpScale,
  selectedExamTerm,
  selectedExamCatalogId,
  selectedCustomExamId,
  customExams,
  completedLectureIds,
  isAdmin,
  muted,
  onSelectMode,
  onSelectChapter,
  onSelectLesson,
  onSelectBossHpScale,
  onSelectExamTerm,
  onSelectExamCatalogId,
  onSelectCustomExam,
  onToggleLectureComplete,
  onPracticeFromLecture,
  onGoToExamFromLecture,
  onOpenJsonModal,
  onToggleMute,
  onStartGame,
}: TitleScreenProps) {
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const [examFilter, setExamFilter] = useState<ExamCatalogFilter>('all');
  const [examSearch, setExamSearch] = useState('');

  const activeChapter =
    CURRICULUM_CHAPTERS.find((c) => c.id === selectedChapterId) ?? CURRICULUM_CHAPTERS[0];

  const previewBoss = selectedMode === 'practice' ? activeChapter.boss : BOSS_RUSH_STAGES[0].boss;
  const effectiveBossHp = getScaledBossHp(
    selectedMode === 'versus' ? 320 : previewBoss.maxHp,
    bossHpScale
  );
  const selectedCustomExam = selectedCustomExamId
    ? customExams.find((e) => e.id === selectedCustomExamId) ?? null
    : null;
  const activeCatalogExam = getExamCatalogEntryById(selectedExamCatalogId);
  const activeExam = getExamPaperConfig(activeCatalogExam?.term ?? selectedExamTerm);
  const examMinutes = selectedCustomExam
    ? selectedCustomExam.durationMinutes
    : STANDARD_EXAM_DURATION_MINUTES;

  const filteredCatalogExams = useMemo(() => {
    const q = examSearch.trim().toLowerCase();
    return CATALOG_100_EXAMS.filter((entry) => {
      if (examFilter !== 'all' && entry.term !== examFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.sourceLabel.toLowerCase().includes(q) ||
        String(entry.number).padStart(3, '0').includes(q)
      );
    });
  }, [examFilter, examSearch]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#080d17] text-slate-100">
      {/* Key-Art Atmospheric Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {!imgFailed['bg'] ? (
          <img
            src={TITLE_BG_IMAGE}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed((prev) => ({ ...prev, bg: true }))}
            className="h-full w-full object-cover object-center opacity-40"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-b from-[#080d17]/75 via-[#080d17]/85 to-[#080d17]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080d17] via-[#080d17]/75 to-transparent" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-between px-4 py-6 sm:px-8 sm:py-8">
        {/* Top Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" aria-hidden="true">
              <polygon
                points="20,2 37,11 37,29 20,38 3,29 3,11"
                fill="#0f172a"
                stroke="#f59e0b"
                strokeWidth="2"
              />
              <polygon
                points="20,8 31,14.5 31,25.5 20,32 9,25.5 9,14.5"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.2"
                strokeOpacity="0.7"
              />
              <path
                d="M14 25 L20 12 L26 25 M16.2 21 H23.8"
                fill="none"
                stroke="#fde68a"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <p className="text-xs font-medium tracking-wide text-amber-400">
                SGK Toán 10 · Kết nối tri thức với cuộc sống
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenJsonModal}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-amber-500/60 bg-slate-900/90 px-4 text-sm font-medium text-amber-200 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
              >
                <FileJson className="h-4 w-4 text-amber-400" />
                Admin · Nạp đề thi
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Bật âm thanh chiến đấu' : 'Tắt âm thanh chiến đấu'}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/90 text-slate-200 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 shrink-0"
            >
              {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
            </button>
          </div>
        </div>

        {/* Center Arena Hub */}
        <main className="my-6 flex flex-col gap-6">
          {/* Header & 5-Mode Selector */}
          <div className="space-y-4">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl text-balance">
              Math Boss Arena 10
            </h1>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" role="tablist" aria-label="Chế độ chơi">
              <button
                type="button"
                role="tab"
                aria-selected={selectedMode === 'practice'}
                onClick={() => onSelectMode('practice')}
                className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm ${
                  selectedMode === 'practice'
                    ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                    : 'border-slate-800 bg-[#0d1526]/90 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                Luyện tập
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedMode === 'boss_rush'}
                onClick={() => onSelectMode('boss_rush')}
                className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm ${
                  selectedMode === 'boss_rush'
                    ? 'border-rose-400 bg-rose-500/15 text-rose-200'
                    : 'border-slate-800 bg-[#0d1526]/90 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <Flame className="h-4 w-4 shrink-0" />
                Boss Rush
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedMode === 'versus'}
                onClick={() => onSelectMode('versus')}
                className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm ${
                  selectedMode === 'versus'
                    ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                    : 'border-slate-800 bg-[#0d1526]/90 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <Users className="h-4 w-4 shrink-0" />
                Đối Kháng 1v1
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedMode === 'exam'}
                onClick={() => onSelectMode('exam')}
                className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm ${
                  selectedMode === 'exam'
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-800 bg-[#0d1526]/90 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <ClipboardList className="h-4 w-4 shrink-0" />
                Làm Đề Thi
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedMode === 'lectures'}
                onClick={() => onSelectMode('lectures')}
                className={`col-span-2 flex items-center justify-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap sm:col-span-1 sm:text-sm ${
                  selectedMode === 'lectures'
                    ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                    : 'border-slate-800 bg-[#0d1526]/90 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <BookMarked className="h-4 w-4 shrink-0" />
                Bài Giảng
              </button>
            </div>
          </div>

          {selectedMode === 'lectures' ? (
            <LecturesView
              completedIds={completedLectureIds}
              onToggleComplete={onToggleLectureComplete}
              onPracticeLesson={onPracticeFromLecture}
              onGoToExam={onGoToExamFromLecture}
            />
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              {/* Left 7 Cols */}
              <section className="flex flex-col justify-between gap-5 lg:col-span-7">

            {selectedMode === 'practice' && (
              <div className="rounded-xl border border-slate-800 bg-[#0d1526]/90 p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-200">
                    1. Chọn Chương (Toán 10 KNTT Tập 1)
                  </h2>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {CURRICULUM_CHAPTERS.map((chapter) => {
                      const active = chapter.id === activeChapter.id;
                      const scaledHp = getScaledBossHp(chapter.boss.maxHp, bossHpScale);
                      return (
                        <button
                          key={chapter.id}
                          type="button"
                          onClick={() => {
                            onSelectChapter(chapter.id);
                            onSelectLesson('all');
                          }}
                          className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-amber-400/80 bg-amber-500/10 text-white'
                              : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white'
                          }`}
                        >
                          <span className="text-xs font-medium text-amber-400">
                            Chương {chapter.numberRoman} · {chapter.boss.name}
                          </span>
                          <span className="mt-0.5 text-sm font-semibold leading-snug">
                            {chapter.title}
                          </span>
                          <span className="mt-1 text-xs text-slate-400 tabular-nums">
                            {chapter.lessons.length} bài · Câu hỏi ∞ · {scaledHp} HP
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-slate-200">
                    2. Chọn Bài học mục tiêu
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectLesson('all')}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        selectedLessonId === 'all'
                          ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      Cả Chương {activeChapter.numberRoman} (∞ câu)
                    </button>
                    {activeChapter.lessons.map((lesson) => {
                      const active = selectedLessonId === lesson.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => onSelectLesson(lesson.id)}
                          className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors text-left ${
                            active
                              ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                              : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          Bài {lesson.number}: {lesson.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {selectedMode === 'boss_rush' && (
              <div className="rounded-xl border border-rose-500/30 bg-[#0d1526]/90 p-5 space-y-3">
                <h2 className="font-display text-lg font-bold text-rose-200">
                  Đấu Trùm Tổng Hợp HK1 — 3 Giai Đoạn Liên Tiếp
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Tổng hợp câu hỏi từ cả 5 chương theo cấu trúc đề thi HK1. Trả lời đúng trừ {BOSS_CORRECT_DAMAGE} HP Boss; trận đấu tự kết thúc ngay khi hạ gục cả 3 Boss.
                </p>
                <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
                  {BOSS_RUSH_STAGES.map((stage, idx) => (
                    <div
                      key={stage.id}
                      className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2.5"
                    >
                      <p className="text-xs font-medium text-rose-400 tabular-nums">
                        Giai đoạn {idx + 1}/3
                      </p>
                      <p className="text-sm font-semibold text-white">{stage.boss.name}</p>
                      <p className="text-xs text-slate-400 tabular-nums">
                        {getScaledBossHp(stage.boss.maxHp, bossHpScale)} HP
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedMode === 'versus' && (
              <div className="rounded-xl border border-sky-500/30 bg-[#0d1526]/90 p-5 space-y-3">
                <h2 className="font-display text-lg font-bold text-sky-200">
                  Chế Độ Đối Kháng 1v1 (2 Người Chơi Trên 1 Máy)
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Hai đấu thủ đua tốc độ giải đề trên cùng một máy. Mỗi câu đúng trừ {BOSS_CORRECT_DAMAGE} HP Boss và ghi điểm; trận đấu tự kết thúc khi Boss hết máu.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-3.5 py-2.5">
                    <p className="text-xs font-semibold text-emerald-300">Người chơi 1 (Trái)</p>
                    <p className="mt-1 font-mono text-sm text-white">Phím: 1 · 2 · 3 · 4</p>
                  </div>
                  <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 px-3.5 py-2.5">
                    <p className="text-xs font-semibold text-amber-300">Người chơi 2 (Phải)</p>
                    <p className="mt-1 font-mono text-sm text-white">Phím: A · S · D · F</p>
                  </div>
                </div>
              </div>
            )}

            {selectedMode === 'exam' && (
              <div className="rounded-xl border border-emerald-500/30 bg-[#0d1526]/90 p-5 space-y-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-emerald-200">
                      1. Ngân hàng {CATALOG_100_EXAMS.length} Đề Thi Lớp 10 (GK1 · CK1 · GK2 · CK2)
                    </h2>
                    <span className="font-mono text-xs text-emerald-300 tabular-nums">
                      Đang hiển thị {filteredCatalogExams.length}/{CATALOG_100_EXAMS.length} đề
                    </span>
                  </div>

                  {/* Term Filter + Search */}
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { key: 'all' as ExamCatalogFilter, label: 'Tất cả (100)' },
                        { key: 'gk1' as ExamCatalogFilter, label: 'Giữa kì 1 (25)' },
                        { key: 'ck1' as ExamCatalogFilter, label: 'Cuối kì 1 (25)' },
                        { key: 'gk2' as ExamCatalogFilter, label: 'Giữa kì 2 (25)' },
                        { key: 'ck2' as ExamCatalogFilter, label: 'Cuối kì 2 (25)' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => {
                          setExamFilter(f.key);
                          if (f.key !== 'all') {
                            onSelectCustomExam(null);
                            onSelectExamTerm(f.key);
                            if (!activeCatalogExam || activeCatalogExam.term !== f.key) {
                              const first = CATALOG_100_EXAMS.find((e) => e.term === f.key);
                              if (first) onSelectExamCatalogId(first.id);
                            }
                          }
                        }}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          examFilter === f.key
                            ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                            : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={examSearch}
                      onChange={(e) => setExamSearch(e.target.value)}
                      placeholder="Tìm đề số, trường THPT hoặc Sở GD&ĐT..."
                      aria-label="Tìm đề thi trong ngân hàng 100 đề"
                      className="w-full rounded-lg border border-slate-700 bg-[#080d17] py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>

                  {/* 100-Exam Scrollable Selector */}
                  <div
                    data-testid="exam-catalog-list"
                    className="grid max-h-[260px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2"
                  >
                    {filteredCatalogExams.length === 0 ? (
                      <div className="col-span-full rounded-lg border border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400">
                        Không tìm thấy đề thi phù hợp với "{examSearch}".
                      </div>
                    ) : (
                      filteredCatalogExams.map((entry) => {
                        const active = !selectedCustomExam && selectedExamCatalogId === entry.id;
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => {
                              onSelectCustomExam(null);
                              onSelectExamTerm(entry.term);
                              onSelectExamCatalogId(entry.id);
                            }}
                            className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition-colors ${
                              active
                                ? 'border-emerald-400 bg-emerald-500/15 text-white'
                                : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white'
                            }`}
                          >
                            <span className="font-mono text-[11px] font-semibold text-emerald-300 tabular-nums">
                              Đề {String(entry.number).padStart(3, '0')} · {getExamPaperConfig(entry.term).shortLabel} · {entry.year}
                            </span>
                            <span className="mt-0.5 line-clamp-1 text-xs font-bold text-white">
                              {entry.sourceLabel}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {customExams.length > 0 && (
                  <div>
                    <h2 className="text-sm font-semibold text-amber-300">
                      2. Đề Thi Được Chuyển Hóa Riêng ({customExams.length} đề)
                    </h2>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {customExams.map((paper) => {
                        const active = selectedCustomExam?.id === paper.id;
                        return (
                          <button
                            key={paper.id}
                            type="button"
                            onClick={() => {
                              onSelectExamCatalogId(null);
                              onSelectCustomExam(paper.id);
                            }}
                            className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                              active
                                ? 'border-amber-400 bg-amber-500/15 text-white'
                                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <span className="text-xs font-semibold text-amber-300">
                              Đề tùy chỉnh · {paper.durationMinutes} phút
                            </span>
                            <span className="mt-0.5 text-sm font-bold text-white">
                              {paper.title}
                            </span>
                            <span className="mt-0.5 text-xs text-slate-400 tabular-nums">
                              {paper.part1Mcq.length} TN · {paper.part2TrueFalse.length} Đ/S · {paper.part3ShortAnswer.length} TLN · {paper.part4Essay.length} Tự luận
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <h2 className="text-sm font-semibold text-emerald-200">
                    {customExams.length > 0 ? '3.' : '2.'} Cấu Trúc Đề Thi Chuẩn 4 Phần
                  </h2>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                    <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                      <p className="font-semibold text-sky-300">Phần I · 3.0 đ</p>
                      <p className="mt-0.5 text-slate-200">12 câu Trắc nghiệm 4 phương án</p>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                      <p className="font-semibold text-emerald-300">Phần II · 2.0 đ</p>
                      <p className="mt-0.5 text-slate-200">4 câu Đúng / Sai (ý a, b, c, d)</p>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                      <p className="font-semibold text-amber-300">Phần III · 3.0 đ</p>
                      <p className="mt-0.5 text-slate-200">6 câu Trả lời ngắn</p>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                      <p className="font-semibold text-rose-300">Phần IV · 2.0 đ</p>
                      <p className="mt-0.5 text-slate-200">4 câu Tự luận (Chụp ảnh + AI chấm)</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Right 5 Cols: Contextual Preview & Start CTA */}
          <aside className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0d1526]/95 p-5 lg:col-span-5">
            {selectedMode === 'exam' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Phòng Thi Trực Tuyến · Lớp 10</span>
                  <span className="font-mono text-emerald-300 tabular-nums">
                    4 phần · 26 câu · {examMinutes} phút
                  </span>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-slate-950/80 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                    {selectedCustomExam
                      ? selectedCustomExam.shortLabel
                      : activeCatalogExam
                      ? `Đề ${String(activeCatalogExam.number).padStart(3, '0')} · ${activeExam.shortLabel}`
                      : activeExam.shortLabel}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-white sm:text-2xl">
                    {selectedCustomExam
                      ? selectedCustomExam.title
                      : activeCatalogExam
                      ? activeCatalogExam.title
                      : activeExam.title}
                  </h2>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {selectedCustomExam
                      ? selectedCustomExam.scopeDescription
                      : activeCatalogExam
                      ? `${activeExam.scopeDescription} · Năm học ${activeCatalogExam.year}`
                      : activeExam.scopeDescription}
                  </p>
                </div>

                <div className="space-y-1.5 text-sm text-slate-300">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                    <span className="text-slate-400">Phần I, II, III</span>
                    <span className="font-mono font-bold text-emerald-300">Chấm tự động (8.0 đ)</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                    <span className="text-slate-400">Phần IV (4 câu Tự luận)</span>
                    <span className="font-medium text-sky-300">Chụp/gửi ảnh + AI chấm (2.0 đ)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Sau khi nộp bài</span>
                    <span className="font-medium text-amber-300">Tổng điểm · Câu sai · Lời giải</span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    {selectedMode === 'practice'
                      ? `Boss Chương ${activeChapter.numberRoman}`
                      : selectedMode === 'boss_rush'
                      ? 'Trùm Mở Màn Giai Đoạn 1'
                      : 'Trùm Sân Đấu 1v1'}
                  </span>
                  <span className="tabular-nums font-mono text-amber-300">
                    {effectiveBossHp} HP · Câu hỏi ∞
                  </span>
                </div>

                <div className="relative mt-3 aspect-square max-h-[280px] w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                  {imgFailed[previewBoss.id] ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 p-6 text-center">
                      <Shield className="h-12 w-12 text-amber-400" />
                      <p className="mt-3 font-display text-xl font-bold text-white">
                        {previewBoss.name}
                      </p>
                    </div>
                  ) : (
                    <img
                      src={previewBoss.portraitUrl}
                      alt={previewBoss.name}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed((prev) => ({ ...prev, [previewBoss.id]: true }))}
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080d17] via-[#080d17]/75 to-transparent p-4">
                    <p className="font-display text-2xl font-bold text-white">
                      {selectedMode === 'practice'
                        ? activeChapter.boss.name
                        : selectedMode === 'boss_rush'
                        ? 'Liên Minh 3 Thủ Lĩnh HK1'
                        : 'Thủ Lĩnh Đấu Trường 1v1'}
                    </p>
                    <p className="text-sm text-slate-300">
                      {selectedMode === 'practice'
                        ? activeChapter.boss.title
                        : 'Tự động kết thúc khi Boss hết HP'}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5">
                  <span className="text-xs font-medium text-slate-400">Cấp độ HP Boss:</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-1">
                    <button
                      type="button"
                      onClick={() => onSelectBossHpScale('standard')}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        bossHpScale === 'standard'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Chuẩn ({previewBoss.maxHp} HP)
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectBossHpScale('quick')}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        bossHpScale === 'quick'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Đấu nhanh ({getScaledBossHp(previewBoss.maxHp, 'quick')} HP)
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 space-y-1.5 text-sm text-slate-300">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                    <span className="text-slate-400">Sát thương mỗi câu đúng</span>
                    <span className="font-mono font-bold text-sky-300">-{BOSS_CORRECT_DAMAGE} HP Boss</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                    <span className="text-slate-400">Tuyệt kỹ Boss (khi sai)</span>
                    <span className="font-medium text-rose-300">-20 HP + Lưu sổ tay</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Combo Bùng Nổ (x3 đúng)</span>
                    <span className="font-medium text-amber-300">-4 HP hoặc Hồi 15 HP</span>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              data-start="true"
              onClick={onStartGame}
              className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-lg bg-amber-500 px-6 py-3.5 font-display text-base font-bold text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              {selectedMode === 'exam' ? (
                <>
                  <ClipboardList className="h-5 w-5" />
                  Bắt đầu làm đề thi
                </>
              ) : (
                <>
                  <Swords className="h-5 w-5" />
                  Bắt đầu chiến đấu
                </>
              )}
              <Play className="h-4 w-4 fill-current" />
            </button>
          </aside>
        </div>
          )}
        </main>

        <footer className="text-center text-xs text-slate-400">
          Phím 1-4 chọn đáp án (1v1: P1 dùng 1-4 · P2 dùng A-S-D-F) · Enter / Space bắt đầu · P tạm dừng · M tắt tiếng
        </footer>
      </div>
    </div>
  );
}
