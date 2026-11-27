import { useMemo, useState } from 'react';
import {
  BookCheck,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  Lightbulb,
  Search,
  Sparkles,
  Swords,
} from 'lucide-react';
import { LECTURES_DATA } from '../data/lecturesData';
import type { ExamTerm, LessonLecture } from '../types/game';
import { MathText } from './MathText';

interface LecturesViewProps {
  completedIds: readonly string[];
  onToggleComplete: (lessonId: string) => void;
  onPracticeLesson: (chapterId: string, lessonId: string) => void;
  onGoToExam: (term: ExamTerm) => void;
}

type SemesterFilter = 'all' | '1' | '2';

export function LecturesView({
  completedIds,
  onToggleComplete,
  onPracticeLesson,
  onGoToExam,
}: LecturesViewProps) {
  const [semesterFilter, setSemesterFilter] = useState<SemesterFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(LECTURES_DATA[0].id);

  const filteredLectures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LECTURES_DATA.filter((lec) => {
      if (semesterFilter === '1' && lec.semester !== 1) return false;
      if (semesterFilter === '2' && lec.semester !== 2) return false;
      if (!q) return true;
      return (
        lec.title.toLowerCase().includes(q) ||
        lec.chapterTitle.toLowerCase().includes(q) ||
        lec.summary.toLowerCase().includes(q) ||
        `bài ${lec.lessonNumber}`.includes(q)
      );
    });
  }, [semesterFilter, searchQuery]);

  const groupedByChapter = useMemo(() => {
    const groups: { chapterId: string; chapterTitle: string; semester: 1 | 2; lessons: LessonLecture[] }[] = [];
    const map = new Map<string, { chapterId: string; chapterTitle: string; semester: 1 | 2; lessons: LessonLecture[] }>();
    for (const lec of filteredLectures) {
      let group = map.get(lec.chapterId);
      if (!group) {
        group = {
          chapterId: lec.chapterId,
          chapterTitle: lec.chapterTitle,
          semester: lec.semester,
          lessons: [],
        };
        map.set(lec.chapterId, group);
        groups.push(group);
      }
      group.lessons.push(lec);
    }
    return groups;
  }, [filteredLectures]);

  const activeLecture = useMemo<LessonLecture>(() => {
    const inFiltered = filteredLectures.find((l) => l.id === selectedLessonId);
    if (inFiltered) return inFiltered;
    if (filteredLectures.length > 0) return filteredLectures[0];
    return LECTURES_DATA.find((l) => l.id === selectedLessonId) ?? LECTURES_DATA[0];
  }, [filteredLectures, selectedLessonId]);

  const currentIndex = LECTURES_DATA.findIndex((l) => l.id === activeLecture.id);
  const prevLecture = currentIndex > 0 ? LECTURES_DATA[currentIndex - 1] : null;
  const nextLecture =
    currentIndex >= 0 && currentIndex < LECTURES_DATA.length - 1
      ? LECTURES_DATA[currentIndex + 1]
      : null;

  const isCompleted = completedIds.includes(activeLecture.id);
  const completedCount = LECTURES_DATA.filter((l) => completedIds.includes(l.id)).length;

  return (
    <div
      data-testid="lectures-view"
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      {/* Left 4 Cols: Chapter & Lesson Navigator */}
      <aside className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#0d1526]/95 p-4 lg:col-span-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-400" />
            <h2 className="font-display text-sm font-bold text-white">
              Hệ thống Bài Giảng Toán 10
            </h2>
          </div>
          <span className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-300 tabular-nums">
            {completedCount}/{LECTURES_DATA.length} bài
          </span>
        </div>

        {/* Semester Filter Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-1">
          {(
            [
              { key: 'all' as SemesterFilter, label: 'Tất cả (27)' },
              { key: '1' as SemesterFilter, label: 'Học kì 1' },
              { key: '2' as SemesterFilter, label: 'Học kì 2' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSemesterFilter(tab.key)}
              className={`rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                semesterFilter === tab.key
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm bài giảng (vd: Vectơ, Parabol, Xác suất)..."
            aria-label="Tìm kiếm bài giảng"
            className="w-full rounded-lg border border-slate-700 bg-[#080d17] py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          />
        </div>

        {/* Grouped Chapters & Lessons Scrollable List */}
        <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
          {groupedByChapter.length === 0 ? (
            <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400">
              Không tìm thấy bài giảng phù hợp với "{searchQuery}".
            </div>
          ) : (
            groupedByChapter.map((group) => (
              <div key={group.chapterId} className="space-y-1.5">
                <p className="sticky top-0 z-10 rounded bg-[#0d1526]/95 py-1 text-xs font-bold text-amber-300">
                  {group.chapterTitle}
                </p>
                <div className="space-y-1">
                  {group.lessons.map((lec) => {
                    const active = lec.id === activeLecture.id;
                    const done = completedIds.includes(lec.id);
                    return (
                      <button
                        key={lec.id}
                        type="button"
                        onClick={() => setSelectedLessonId(lec.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'border-sky-400 bg-sky-500/15 text-white'
                            : 'border-slate-800/90 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white'
                        }`}
                      >
                        <span className="leading-snug">
                          <span className="font-mono font-bold text-sky-300">
                            Bài {lec.lessonNumber}:{' '}
                          </span>
                          <span className="font-medium">{lec.title}</span>
                        </span>
                        {done && (
                          <CheckCircle2
                            aria-label="Đã học"
                            className="h-4 w-4 shrink-0 text-emerald-400"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Right 8 Cols: Active Lecture Reader */}
      <article
        data-testid="lecture-reader"
        className="flex flex-col justify-between gap-5 rounded-xl border border-slate-800 bg-[#0d1526]/95 p-5 sm:p-6 lg:col-span-8"
      >
        <div className="space-y-5">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">
                Học kì {activeLecture.semester} · {activeLecture.chapterTitle}
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                Bài {activeLecture.lessonNumber}: {activeLecture.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onToggleComplete(activeLecture.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
                isCompleted
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-emerald-400/60'
              }`}
            >
              <BookCheck className="h-4 w-4" />
              {isCompleted ? 'Đã hoàn thành bài' : 'Đánh dấu đã học'}
            </button>
          </div>

          {/* Summary */}
          <section className="rounded-xl border border-sky-500/25 bg-sky-950/15 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-sky-300">
              <Compass className="h-4 w-4" />
              Mục tiêu & Tóm tắt trọng tâm
            </h3>
            <div className="mt-2 text-sm leading-relaxed text-slate-200">
              <MathText text={activeLecture.summary} />
            </div>
          </section>

          {/* Key Formulas */}
          <section className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-amber-300">
              <Sparkles className="h-4 w-4" />
              Kiến thức & Công thức cốt lõi
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {activeLecture.keyFormulas.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-900/75 p-4"
                >
                  <p className="text-xs font-bold text-amber-200">{item.title}</p>
                  <div className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-100">
                    <MathText text={item.content} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Problem-Solving Methods */}
          <section className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-emerald-300">
              <Lightbulb className="h-4 w-4" />
              Phương pháp giải nhanh & Lưu ý thi cử
            </h3>
            <ul className="space-y-2 rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-4 text-sm leading-relaxed text-slate-200">
              {activeLecture.methods.map((method, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span>
                    <MathText text={method} />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Worked Examples */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-sky-300">
              Ví dụ minh họa có lời giải chi tiết
            </h3>
            <div className="space-y-3">
              {activeLecture.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-sky-300">
                    {ex.title}
                  </p>
                  <div className="mt-1.5 text-sm font-medium leading-relaxed text-white">
                    <MathText text={ex.problem} />
                  </div>
                  <div className="mt-3 border-t border-slate-800/90 pt-2.5 text-sm leading-relaxed text-emerald-200">
                    <span className="font-bold text-emerald-300">Lời giải: </span>
                    <MathText text={ex.solution} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Bottom Navigation & Practice CTA */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!prevLecture}
              onClick={() => prevLecture && setSelectedLessonId(prevLecture.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Bài trước
            </button>
            <button
              type="button"
              disabled={!nextLecture}
              onClick={() => nextLecture && setSelectedLessonId(nextLecture.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-40"
            >
              Bài tiếp
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {activeLecture.semester === 1 ? (
            <button
              type="button"
              onClick={() => onPracticeLesson(activeLecture.chapterId, activeLecture.id)}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
            >
              <Swords className="h-4 w-4" />
              Luyện tập bài này với Boss
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                onGoToExam(activeLecture.chapterId === 'ch6' ? 'gk2' : 'ck2')
              }
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <ClipboardList className="h-4 w-4" />
              Làm đề thi Học kì 2
            </button>
          )}
        </footer>
      </article>
    </div>
  );
}
