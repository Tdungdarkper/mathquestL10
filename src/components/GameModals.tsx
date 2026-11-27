import { useState } from 'react';
import {
  BookCheck,
  Flag,
  Home,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { BattleMetrics, ExamItemReview } from '../types/game';
import { MathText } from './MathText';

interface PauseModalProps {
  open: boolean;
  isExam?: boolean;
  onResume: () => void;
  onEndAndReview: () => void;
  onRestart: () => void;
  onBackToTitle: () => void;
}

export function PauseModal({
  open,
  isExam = false,
  onResume,
  onEndAndReview,
  onRestart,
  onBackToTitle,
}: PauseModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0d1526] p-6 text-center shadow-2xl">
        <h2 id="pause-modal-title" className="font-display text-2xl font-bold text-white">
          {isExam ? 'Bài thi đang tạm dừng' : 'Trận đấu đang tạm dừng'}
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          {isExam
            ? 'Đồng hồ làm bài đang được giữ nguyên. Bạn có thể tiếp tục hoặc nộp bài ngay để xem điểm.'
            : 'Đồng hồ đếm ngược đã được giữ nguyên. Bạn có thể tiếp tục hoặc kết thúc sớm để xem thống kê câu đúng/sai.'}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400"
          >
            <Play className="h-4 w-4 fill-current" />
            {isExam ? 'Tiếp tục làm bài' : 'Tiếp tục chiến đấu'}
          </button>
          <button
            type="button"
            onClick={onEndAndReview}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/15 px-5 py-2.5 text-sm font-semibold text-sky-200 transition-colors hover:bg-sky-500/25"
          >
            <Flag className="h-4 w-4" />
            {isExam ? 'Nộp bài & Xem điểm' : 'Kết thúc & Xem thống kê câu sai'}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            {isExam ? 'Làm đề mới' : 'Đấu lại từ đầu'}
          </button>
          <button
            type="button"
            onClick={onBackToTitle}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 px-5 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-white"
          >
            <Home className="h-4 w-4" />
            Về sảnh chính
          </button>
        </div>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  metrics: BattleMetrics | null;
  onPlayAgain: () => void;
  onBackToTitle: () => void;
}

export function GameOverModal({ metrics, onPlayAgain, onBackToTitle }: GameOverModalProps) {
  const [examFilter, setExamFilter] = useState<'wrong' | 'all'>('wrong');

  if (!metrics) return null;

  const accuracy =
    metrics.questionsAnswered > 0
      ? Math.round((metrics.correctCount / metrics.questionsAnswered) * 100)
      : 0;

  const summary = metrics.structuredExamSummary;
  const displayedExamReviews: ExamItemReview[] = summary
    ? examFilter === 'wrong'
      ? summary.wrongReviews
      : summary.allReviews
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-xl border border-slate-700 bg-[#0d1526] p-6 shadow-2xl">
        {/* Header Summary */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full border ${
              metrics.victory
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
            }`}
          >
            {metrics.victory ? <Trophy className="h-6 w-6" /> : <ShieldAlert className="h-6 w-6" />}
          </div>

          <h2 id="gameover-modal-title" className="mt-2.5 font-display text-2xl font-extrabold text-white sm:text-3xl">
            {metrics.mode === 'exam'
              ? `Kết Quả: ${metrics.examTermLabel ?? 'Đề Thi Toán 10'}`
              : metrics.mode === 'versus'
              ? metrics.winnerLabel ?? 'Kết thúc đối kháng 1v1'
              : metrics.victory
              ? 'Boss Đã Hết Máu · Chiến Thắng!'
              : 'Tổng Kết Trận Chiến'}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {metrics.mode === 'exam'
              ? `Hoàn thành trong ${Math.floor(metrics.elapsedSeconds / 60)} phút ${metrics.elapsedSeconds % 60} giây.`
              : metrics.mode === 'versus'
              ? `Trận đấu với ${metrics.bossName} đã khép lại (${metrics.elapsedSeconds}s).`
              : metrics.victory
              ? `Bạn đã hạ gục ${metrics.bossName} và bảo toàn ${metrics.playerHpRemaining} HP!`
              : `${metrics.bossName} còn ${metrics.bossHpRemaining}/${metrics.bossMaxHp} HP. Xem lại các câu sai bên dưới để rút kinh nghiệm!`}
          </p>
        </div>

        {/* Metrics Grid */}
        {metrics.mode === 'exam' && summary ? (
          <div className="mt-4 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5 tabular-nums sm:grid-cols-4">
              <div className="rounded-lg border border-amber-500/40 bg-amber-950/25 p-3 text-center">
                <p className="text-xs text-amber-300">Tổng điểm</p>
                <p data-testid="exam-score-10" className="mt-1 font-display text-xl font-extrabold text-amber-200">
                  {summary.totalScore10.toFixed(2)} / 10
                </p>
              </div>
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3 text-center">
                <p className="text-xs text-emerald-300">Câu đúng tuyệt đối</p>
                <p data-testid="stat-correct" className="mt-1 font-display text-xl font-bold text-emerald-200">
                  {summary.totalCorrectQuestions}
                </p>
              </div>
              <div className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-3 text-center">
                <p className="text-xs text-rose-300">Câu sai / Mất điểm</p>
                <p data-testid="stat-wrong" className="mt-1 font-display text-xl font-bold text-rose-200">
                  {summary.totalWrongQuestions}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 text-center">
                <p className="text-xs text-slate-400">Chưa làm</p>
                <p className="mt-1 font-display text-xl font-bold text-slate-200">
                  {summary.totalUnansweredQuestions}
                </p>
              </div>
            </div>

            {/* 4-Part Score Breakdown */}
            <div className="grid grid-cols-2 gap-2 text-xs tabular-nums sm:grid-cols-4">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
                <span className="text-sky-300 font-semibold">Phần I (TN)</span>
                <p className="mt-0.5 font-mono text-white">
                  {summary.part1Score.toFixed(2)}/{summary.part1Max} đ · {summary.part1Correct}/{summary.part1Total} câu
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
                <span className="text-emerald-300 font-semibold">Phần II (Đ/S)</span>
                <p className="mt-0.5 font-mono text-white">
                  {summary.part2Score.toFixed(2)}/{summary.part2Max} đ · {summary.part2CorrectStatements}/{summary.part2TotalStatements} ý
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
                <span className="text-amber-300 font-semibold">Phần III (TLN)</span>
                <p className="mt-0.5 font-mono text-white">
                  {summary.part3Score.toFixed(2)}/{summary.part3Max} đ · {summary.part3Correct}/{summary.part3Total} câu
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
                <span className="text-rose-300 font-semibold">Phần IV (Tự luận)</span>
                <p className="mt-0.5 font-mono text-white">
                  {summary.part4Score.toFixed(2)}/{summary.part4Max} đ · {summary.part4GradedCount}/{summary.part4Total} AI chấm
                </p>
              </div>
            </div>
          </div>
        ) : metrics.mode === 'versus' ? (
          <div className="mt-4 grid grid-cols-2 gap-3 tabular-nums sm:grid-cols-4">
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/25 p-3 text-center">
              <p className="text-xs text-emerald-300">Người chơi 1</p>
              <p className="mt-1 font-display text-xl font-bold text-white">
                {metrics.p1Score ?? 0} đ
              </p>
            </div>
            <div className="rounded-lg border border-amber-500/30 bg-amber-950/25 p-3 text-center">
              <p className="text-xs text-amber-300">Người chơi 2</p>
              <p className="mt-1 font-display text-xl font-bold text-white">
                {metrics.p2Score ?? 0} đ
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 text-center">
              <p className="text-xs text-slate-400">Số câu đúng</p>
              <p className="mt-1 font-display text-xl font-bold text-emerald-300">
                {metrics.correctCount}
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 text-center">
              <p className="text-xs text-slate-400">Lượt trả lời sai</p>
              <p className="mt-1 font-display text-xl font-bold text-rose-300">
                {metrics.wrongCount}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-2.5 tabular-nums sm:grid-cols-4">
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3 text-center">
              <p className="text-xs text-emerald-300">Số câu đúng</p>
              <p data-testid="stat-correct" className="mt-1 font-display text-xl font-bold text-emerald-200">
                {metrics.correctCount}
              </p>
            </div>
            <div className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-3 text-center">
              <p className="text-xs text-rose-300">Số câu sai</p>
              <p data-testid="stat-wrong" className="mt-1 font-display text-xl font-bold text-rose-200">
                {metrics.wrongCount}
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 text-center">
              <p className="text-xs text-slate-400">Chính xác</p>
              <p className="mt-1 font-display text-xl font-bold text-amber-300">
                {accuracy}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 text-center">
              <p className="text-xs text-slate-400">Combo / Thời gian</p>
              <p className="mt-1 font-display text-lg font-bold text-sky-300">
                x{metrics.maxCombo} · {metrics.elapsedSeconds}s
              </p>
            </div>
          </div>
        )}

        {/* Review Section */}
        <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-slate-800 bg-[#080d17]/90 p-4">
          {metrics.mode === 'exam' && summary ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-amber-300">
                  <BookCheck className="h-4 w-4" />
                  Thống kê câu sai & Lời giải chi tiết
                </h3>
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setExamFilter('wrong')}
                    className={`rounded-md border px-2.5 py-1 font-semibold transition-colors ${
                      examFilter === 'wrong'
                        ? 'border-rose-400 bg-rose-500/15 text-rose-200'
                        : 'border-slate-700 bg-slate-900 text-slate-300'
                    }`}
                  >
                    Câu sai / Chưa tối đa ({summary.wrongReviews.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setExamFilter('all')}
                    className={`rounded-md border px-2.5 py-1 font-semibold transition-colors ${
                      examFilter === 'all'
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : 'border-slate-700 bg-slate-900 text-slate-300'
                    }`}
                  >
                    Tất cả ({summary.allReviews.length})
                  </button>
                </div>
              </div>

              {displayedExamReviews.length === 0 ? (
                <p className="py-6 text-center text-sm text-emerald-300">
                  Xuất sắc! Bạn đạt điểm tuyệt đối ở tất cả các câu hỏi.
                </p>
              ) : (
                <div data-testid="wrong-review-list" className="mt-3 space-y-3">
                  {displayedExamReviews.map((item) => (
                    <article
                      key={item.key}
                      className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            item.isFullyCorrect ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {item.partLabel} · Câu #{item.questionNumber} ·{' '}
                          {item.isFullyCorrect
                            ? 'Đạt tối đa'
                            : item.isUnanswered
                            ? 'Chưa làm'
                            : 'Chưa đúng / Chưa đủ điểm'}
                        </span>
                        <span className="font-mono font-bold text-amber-300 tabular-nums">
                          {item.earnedPoints.toFixed(2)} / {item.maxPoints} đ
                        </span>
                      </div>

                      <div className="mt-1.5 font-medium text-white leading-relaxed">
                        <MathText text={item.prompt} />
                      </div>

                      {/* Part II sub-statements */}
                      {item.part === 'part2' && item.subItems && (
                        <div className="mt-2.5 space-y-1.5 text-xs">
                          {item.subItems.map((sub) => (
                            <div
                              key={sub.label}
                              className={`rounded border px-2.5 py-1.5 ${
                                sub.isCorrect
                                  ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-100'
                                  : 'border-rose-500/30 bg-rose-950/25 text-rose-100'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>
                                  <strong className="font-mono">{sub.label})</strong>{' '}
                                  <MathText text={sub.text} />
                                </span>
                                <span className="font-semibold whitespace-nowrap">
                                  Bạn: {sub.userChoice === null ? '—' : sub.userChoice ? 'Đúng' : 'Sai'} · Đáp án:{' '}
                                  {sub.correctChoice ? 'Đúng' : 'Sai'}
                                </span>
                              </div>
                              {!sub.isCorrect && (
                                <p className="mt-1 text-slate-300">
                                  → <MathText text={sub.explanation} />
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Part I / Part III comparison */}
                      {(item.part === 'part1' || item.part === 'part3') && (
                        <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                          <div className="rounded border border-rose-500/30 bg-rose-950/30 px-2.5 py-1.5 text-rose-200">
                            Bài làm của bạn: <MathText text={item.userAnswerDisplay} />
                          </div>
                          <div className="rounded border border-emerald-500/30 bg-emerald-950/30 px-2.5 py-1.5 text-emerald-200">
                            Đáp án đúng: <MathText text={item.correctAnswerDisplay} />
                          </div>
                        </div>
                      )}

                      {/* Part IV Essay AI Review */}
                      {item.part === 'part4' && (
                        <div className="mt-2.5 space-y-2 text-xs">
                          {item.essayImageDataUrl && (
                            <img
                              src={item.essayImageDataUrl}
                              alt={`Ảnh bài làm câu tự luận ${item.questionNumber}`}
                              className="max-h-40 rounded border border-slate-700 bg-black/40 object-contain"
                            />
                          )}
                          {item.essayAiResult && (
                            <div
                              className={`rounded border px-3 py-2 ${
                                item.essayAiResult.status === 'error'
                                  ? 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                                  : 'border-sky-500/40 bg-sky-950/30 text-sky-100'
                              }`}
                            >
                              <p className="flex items-center gap-1.5 font-semibold text-sky-300">
                                <Sparkles className="h-3.5 w-3.5" />
                                Nhận xét chấm bài AI:
                              </p>
                              <p className="mt-1 leading-relaxed">
                                <MathText text={item.essayAiResult.feedback} />
                              </p>
                              {item.essayAiResult.stepBreakdown.length > 0 && (
                                <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-slate-200">
                                  {item.essayAiResult.stepBreakdown.map((step, sIdx) => (
                                    <li key={sIdx}>
                                      <MathText text={step} />
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="mt-2 rounded border border-slate-800 bg-[#080d17] px-3 py-2 text-xs leading-relaxed text-slate-300">
                        <span className="font-semibold text-amber-300">Lời giải chi tiết: </span>
                        <MathText text={item.explanation} />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-amber-300">
                  <BookCheck className="h-4 w-4" />
                  Sổ tay câu sai & Lời giải chi tiết ({metrics.wrongHistory.length} câu)
                </h3>
                <span className="text-xs text-slate-400 tabular-nums">
                  Tổng số câu: {metrics.questionsAnswered}
                </span>
              </div>

              {metrics.wrongHistory.length === 0 ? (
                <p className="py-6 text-center text-sm text-emerald-300">
                  Xuất sắc! Bạn đạt điểm tuyệt đối và không mắc lỗi sai nào.
                </p>
              ) : (
                <div data-testid="wrong-review-list" className="mt-3 space-y-3">
                  {metrics.wrongHistory.map((item, idx) => (
                    <article
                      key={`${item.question.id}-${idx}`}
                      className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                        <span className="font-semibold text-rose-300">
                          Câu #{item.questionNumber} · {item.timedOut ? 'Bỏ trống / Hết giờ' : 'Chọn sai'}
                        </span>
                        {item.question.source && <span>{item.question.source}</span>}
                      </div>

                      <div className="mt-1.5 font-medium text-white leading-relaxed">
                        <MathText text={item.question.question} />
                      </div>

                      <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                        <div className="rounded border border-rose-500/30 bg-rose-950/30 px-2.5 py-1.5 text-rose-200">
                          Bạn chọn:{' '}
                          {item.timedOut || item.selectedOptionIndex === null ? (
                            <span className="font-semibold">Chưa trả lời</span>
                          ) : (
                            <MathText text={item.question.options[item.selectedOptionIndex]} />
                          )}
                        </div>
                        <div className="rounded border border-emerald-500/30 bg-emerald-950/30 px-2.5 py-1.5 text-emerald-200">
                          Đáp án đúng:{' '}
                          <MathText text={item.question.options[item.question.correctIndex]} />
                        </div>
                      </div>

                      <div className="mt-2 rounded border border-slate-800 bg-[#080d17] px-3 py-2 text-xs leading-relaxed text-slate-300">
                        <span className="font-semibold text-amber-300">Lời giải chi tiết: </span>
                        <MathText text={item.question.explanation} />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            {metrics.mode === 'exam' ? 'Làm đề mới' : 'Đấu lại'}
          </button>
          <button
            type="button"
            onClick={onBackToTitle}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
          >
            <Home className="h-4 w-4" />
            Về sảnh chính
          </button>
        </div>
      </div>
    </div>
  );
}
