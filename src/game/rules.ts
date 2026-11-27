import { generateUnlimitedQuestion } from '../data/questionGenerator';
import type {
  BossHpScale,
  Difficulty,
  EssayAiGradeResult,
  EssaySubmissionItem,
  ExamItemReview,
  GameMode,
  MathQuestion,
  StructuredExamPaper,
  StructuredExamSummary,
  WrongAnswerRecord,
} from '../types/game';

export const PLAYER_MAX_HP = 100;
export const BOSS_CORRECT_DAMAGE = 2;
export const BOSS_COUNTER_DAMAGE = 20;
export const COMBO_BURST_THRESHOLD = 3;
export const COMBO_HEAL_AMOUNT = 15;
export const VERSUS_RECOIL_DAMAGE = 15;

export function getTimeLimitForDifficulty(difficulty: Difficulty): number {
  switch (difficulty) {
    case 'NhanBiet':
      return 20;
    case 'ThongHieu':
      return 30;
    case 'VanDung':
      return 45;
  }
}

export function getDifficultyLabel(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'NhanBiet':
      return 'Nhận biết';
    case 'ThongHieu':
      return 'Thông hiểu';
    case 'VanDung':
      return 'Vận dụng';
  }
}

export function getScaledBossHp(baseMaxHp: number, scale: BossHpScale): number {
  if (scale === 'quick') {
    return Math.max(10, Math.round(baseMaxHp / 10));
  }
  return baseMaxHp;
}

export interface DamageInput {
  difficulty: Difficulty;
  timeRemaining: number;
  timeLimit: number;
  burstDoubleActive: boolean;
}

export function calculatePlayerDamage(input: DamageInput): {
  damage: number;
  speedBonus: number;
  isCrit: boolean;
} {
  const ratio =
    input.timeLimit > 0
      ? Math.max(0, Math.min(1, input.timeRemaining / input.timeLimit))
      : 0;
  const speedBonus = Math.round(ratio * 20);
  const isCrit = input.burstDoubleActive;
  const damage = isCrit ? BOSS_CORRECT_DAMAGE * 2 : BOSS_CORRECT_DAMAGE;
  return {
    damage,
    speedBonus,
    isCrit,
  };
}

export function applyBurstHeal(currentHp: number, maxHp = PLAYER_MAX_HP): number {
  return Math.min(maxHp, currentHp + COMBO_HEAL_AMOUNT);
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function selectQuestionsForSession(params: {
  allQuestions: readonly MathQuestion[];
  mode: GameMode;
  chapterId: string;
  lessonId: string | 'all';
  rng?: () => number;
}): MathQuestion[] {
  const { allQuestions, mode, chapterId, lessonId, rng = Math.random } = params;

  if (mode === 'boss_rush' || mode === 'versus' || mode === 'exam') {
    const nhanBiet = shuffleArray(
      allQuestions.filter((q) => q.difficulty === 'NhanBiet'),
      rng
    );
    const thongHieu = shuffleArray(
      allQuestions.filter((q) => q.difficulty === 'ThongHieu'),
      rng
    );
    const vanDung = shuffleArray(
      allQuestions.filter((q) => q.difficulty === 'VanDung'),
      rng
    );
    const mixed: MathQuestion[] = [];
    const maxLen = Math.max(nhanBiet.length, thongHieu.length, vanDung.length);
    for (let i = 0; i < maxLen; i++) {
      if (nhanBiet[i]) mixed.push(nhanBiet[i]);
      if (thongHieu[i]) mixed.push(thongHieu[i]);
      if (vanDung[i]) mixed.push(vanDung[i]);
    }
    return mixed;
  }

  let filtered = allQuestions.filter((q) => q.chapterId === chapterId);
  if (lessonId !== 'all') {
    const byLesson = filtered.filter((q) => q.lessonId === lessonId);
    if (byLesson.length > 0) {
      filtered = byLesson;
    }
  }
  if (filtered.length === 0) {
    return shuffleArray(allQuestions, rng);
  }
  return shuffleArray(filtered, rng);
}

export function getEndlessQuestionAt(params: {
  cursor: number;
  initialDeck: readonly MathQuestion[];
  mode: GameMode;
  chapterId: string;
  lessonId: string | 'all';
  rng?: () => number;
}): MathQuestion {
  const { cursor, initialDeck, mode, chapterId, lessonId, rng = Math.random } = params;

  const curatedIndex = Math.floor(cursor / 2);
  if (cursor % 2 === 0 && curatedIndex < initialDeck.length) {
    return initialDeck[curatedIndex];
  }

  return generateUnlimitedQuestion({
    chapterId: mode === 'practice' ? chapterId : undefined,
    lessonId: mode === 'practice' ? lessonId : 'all',
    rng,
  });
}

export interface ExamGradeResult {
  totalQuestions: number;
  questionsAnswered: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  score10: number;
  wrongHistory: WrongAnswerRecord[];
}

export function gradeExamSubmission(
  questions: readonly MathQuestion[],
  selectedAnswers: readonly (number | null)[]
): ExamGradeResult {
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  const wrongHistory: WrongAnswerRecord[] = [];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const chosen = selectedAnswers[i] ?? null;
    if (chosen === null) {
      unansweredCount++;
      wrongCount++;
      wrongHistory.push({
        questionNumber: i + 1,
        question: q,
        selectedOptionIndex: null,
        timedOut: true,
      });
    } else if (chosen === q.correctIndex) {
      correctCount++;
    } else {
      wrongCount++;
      wrongHistory.push({
        questionNumber: i + 1,
        question: q,
        selectedOptionIndex: chosen,
        timedOut: false,
      });
    }
  }

  const totalQuestions = questions.length;
  const score10 =
    totalQuestions > 0 ? Math.round(((correctCount / totalQuestions) * 10) * 100) / 100 : 0;

  return {
    totalQuestions,
    questionsAnswered: totalQuestions - unansweredCount,
    correctCount,
    wrongCount,
    unansweredCount,
    score10,
    wrongHistory,
  };
}

export interface ValidationResult {
  ok: boolean;
  questions: MathQuestion[];
  error?: string;
}

const VALID_DIFFICULTIES = new Set<string>(['NhanBiet', 'ThongHieu', 'VanDung']);

export function validateCustomQuestionsJson(rawText: string): ValidationResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, questions: [], error: 'Vui lòng dán nội dung JSON trước khi nạp đề.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      questions: [],
      error: 'Cú pháp JSON không hợp lệ. Hãy kiểm tra lại dấu ngoặc hoặc dấu phẩy.',
    };
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return {
      ok: false,
      questions: [],
      error: 'Dữ liệu JSON phải là một mảng (array) chứa ít nhất 1 câu hỏi.',
    };
  }

  const validQuestions: MathQuestion[] = [];
  for (let i = 0; i < parsed.length; i++) {
    const item = parsed[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') {
      return { ok: false, questions: [], error: `Phần tử thứ ${i + 1} không phải object hợp lệ.` };
    }
    const chapterId = typeof item.chapterId === 'string' && item.chapterId.trim() ? item.chapterId.trim() : 'ch1';
    const lessonId = typeof item.lessonId === 'string' && item.lessonId.trim() ? item.lessonId.trim() : 'bai1';
    const difficulty =
      typeof item.difficulty === 'string' && VALID_DIFFICULTIES.has(item.difficulty)
        ? (item.difficulty as Difficulty)
        : 'ThongHieu';
    if (typeof item.question !== 'string' || !item.question.trim()) {
      return { ok: false, questions: [], error: `Câu hỏi thứ ${i + 1} thiếu trường "question".` };
    }
    if (!Array.isArray(item.options) || item.options.length !== 4 || item.options.some((o) => typeof o !== 'string')) {
      return {
        ok: false,
        questions: [],
        error: `Câu hỏi thứ ${i + 1} phải có mảng "options" gồm đúng 4 chuỗi đáp án.`,
      };
    }
    if (typeof item.correctIndex !== 'number' || ![0, 1, 2, 3].includes(item.correctIndex)) {
      return {
        ok: false,
        questions: [],
        error: `Câu hỏi thứ ${i + 1} phải có "correctIndex" là 0, 1, 2 hoặc 3.`,
      };
    }
    const explanation =
      typeof item.explanation === 'string' && item.explanation.trim()
        ? item.explanation.trim()
        : 'Xem lại công thức trọng tâm trong SGK Toán 10.';
    const source =
      typeof item.source === 'string' && item.source.trim()
        ? item.source.trim()
        : 'Nguồn JSON Admin';

    validQuestions.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `custom-${Date.now()}-${i}`,
      chapterId,
      lessonId,
      difficulty,
      question: item.question.trim(),
      options: [item.options[0], item.options[1], item.options[2], item.options[3]],
      correctIndex: item.correctIndex as 0 | 1 | 2 | 3,
      explanation,
      source,
    });
  }

  return { ok: true, questions: validQuestions };
}

export const PART1_MCQ_POINTS = 0.25; // 12 * 0.25 = 3.0 đ
export const PART2_TF_MAX_POINTS = 0.5; // 4 * 0.5 = 2.0 đ
export const PART3_SA_POINTS = 0.5; // 6 * 0.5 = 3.0 đ
export const PART4_ESSAY_DEFAULT_POINTS = 0.5; // 4 * 0.5 = 2.0 đ

export function scoreTrueFalseQuestion(correctStatementCount: number): number {
  switch (correctStatementCount) {
    case 1:
      return 0.1;
    case 2:
      return 0.2;
    case 3:
      return 0.3;
    case 4:
      return 0.5;
    default:
      return 0;
  }
}

function parseMathNumericValue(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/,/g, '.')
    .replace(/\s+/g, '')
    .replace(/^\((.*)\)$/, '$1');
  if (!cleaned) return null;

  // Fraction a/b
  const fracMatch = cleaned.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
      return num / den;
    }
  }

  // Plain decimal / integer
  if (/^[+-]?\d+(?:\.\d+)?$/.test(cleaned)) {
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : null;
  }

  return null;
}

export function compareShortAnswers(
  userInput: string,
  correctAnswer: string,
  acceptedAnswers: readonly string[] = []
): boolean {
  const trimmed = userInput.trim();
  if (!trimmed) return false;

  const normalizeText = (s: string) =>
    s.trim().toLowerCase().replace(/,/g, '.').replace(/\s+/g, '');

  const candidates = [correctAnswer, ...acceptedAnswers];
  const normUser = normalizeText(trimmed);

  for (const cand of candidates) {
    if (normUser === normalizeText(cand)) {
      return true;
    }
    const userNum = parseMathNumericValue(trimmed);
    const candNum = parseMathNumericValue(cand);
    if (userNum !== null && candNum !== null && Math.abs(userNum - candNum) <= 0.01) {
      return true;
    }
  }
  return false;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function gradeStructuredExam(params: {
  paper: StructuredExamPaper;
  part1Answers: readonly (number | null)[];
  part2Answers: readonly [boolean | null, boolean | null, boolean | null, boolean | null][];
  part3Answers: readonly string[];
  essaySubmissions: readonly EssaySubmissionItem[];
  essayAiResults: readonly EssayAiGradeResult[];
}): StructuredExamSummary {
  const { paper, part1Answers, part2Answers, part3Answers, essaySubmissions, essayAiResults } = params;

  const allReviews: ExamItemReview[] = [];
  let part1Score = 0;
  let part1Correct = 0;

  let part2Score = 0;
  let part2CorrectStatements = 0;
  const part2TotalStatements = paper.part2TrueFalse.length * 4;

  let part3Score = 0;
  let part3Correct = 0;

  let part4Score = 0;
  let part4GradedCount = 0;

  let totalCorrectQuestions = 0;
  let totalWrongQuestions = 0;
  let totalUnansweredQuestions = 0;

  // Part I: 12 MCQ
  paper.part1Mcq.forEach((q, idx) => {
    const chosen = part1Answers[idx] ?? null;
    const isUnanswered = chosen === null;
    const isCorrect = chosen === q.correctIndex;
    const earned = isCorrect ? PART1_MCQ_POINTS : 0;
    part1Score += earned;
    if (isCorrect) {
      part1Correct++;
      totalCorrectQuestions++;
    } else {
      totalWrongQuestions++;
      if (isUnanswered) totalUnansweredQuestions++;
    }

    allReviews.push({
      key: `p1-${q.id}-${idx}`,
      part: 'part1',
      partLabel: 'Phần I · Trắc nghiệm',
      questionNumber: idx + 1,
      prompt: q.question,
      isFullyCorrect: isCorrect,
      isUnanswered,
      earnedPoints: earned,
      maxPoints: PART1_MCQ_POINTS,
      userAnswerDisplay: isUnanswered
        ? 'Chưa trả lời'
        : `${OPTION_LETTERS[chosen]}. ${q.options[chosen]}`,
      correctAnswerDisplay: `${OPTION_LETTERS[q.correctIndex]}. ${q.options[q.correctIndex]}`,
      explanation: q.explanation,
      source: q.source,
    });
  });

  // Part II: 4 True/False (a, b, c, d)
  paper.part2TrueFalse.forEach((q, idx) => {
    const userRow = part2Answers[idx] ?? [null, null, null, null];
    let correctStmts = 0;
    let answeredStmts = 0;
    const subItems = q.statements.map((st, sIdx) => {
      const userChoice = userRow[sIdx] ?? null;
      if (userChoice !== null) answeredStmts++;
      const ok = userChoice !== null && userChoice === st.isTrue;
      if (ok) {
        correctStmts++;
        part2CorrectStatements++;
      }
      return {
        label: st.label,
        text: st.text,
        userChoice,
        correctChoice: st.isTrue,
        isCorrect: ok,
        explanation: st.explanation,
      };
    });

    const isUnanswered = answeredStmts === 0;
    const isFullyCorrect = correctStmts === 4;
    const earned = scoreTrueFalseQuestion(correctStmts);
    part2Score += earned;

    if (isFullyCorrect) {
      totalCorrectQuestions++;
    } else {
      totalWrongQuestions++;
      if (isUnanswered) totalUnansweredQuestions++;
    }

    allReviews.push({
      key: `p2-${q.id}-${idx}`,
      part: 'part2',
      partLabel: 'Phần II · Đúng / Sai',
      questionNumber: idx + 1,
      prompt: q.prompt,
      isFullyCorrect,
      isUnanswered,
      earnedPoints: earned,
      maxPoints: PART2_TF_MAX_POINTS,
      userAnswerDisplay: isUnanswered
        ? 'Chưa trả lời'
        : subItems
            .map((s) => `${s.label}) ${s.userChoice === null ? '—' : s.userChoice ? 'Đúng' : 'Sai'}`)
            .join(' · '),
      correctAnswerDisplay: subItems
        .map((s) => `${s.label}) ${s.correctChoice ? 'Đúng' : 'Sai'}`)
        .join(' · '),
      explanation: q.explanation,
      source: q.source,
      subItems,
    });
  });

  // Part III: 6 Short Answer
  paper.part3ShortAnswer.forEach((q, idx) => {
    const rawUser = (part3Answers[idx] ?? '').trim();
    const isUnanswered = rawUser.length === 0;
    const isCorrect = !isUnanswered && compareShortAnswers(rawUser, q.correctAnswer, q.acceptedAnswers);
    const earned = isCorrect ? PART3_SA_POINTS : 0;
    part3Score += earned;

    if (isCorrect) {
      part3Correct++;
      totalCorrectQuestions++;
    } else {
      totalWrongQuestions++;
      if (isUnanswered) totalUnansweredQuestions++;
    }

    allReviews.push({
      key: `p3-${q.id}-${idx}`,
      part: 'part3',
      partLabel: 'Phần III · Trả lời ngắn',
      questionNumber: idx + 1,
      prompt: q.prompt,
      isFullyCorrect: isCorrect,
      isUnanswered,
      earnedPoints: earned,
      maxPoints: PART3_SA_POINTS,
      userAnswerDisplay: isUnanswered ? 'Chưa trả lời' : rawUser,
      correctAnswerDisplay: q.correctAnswer,
      explanation: q.explanation,
      source: q.source,
    });
  });

  // Part IV: 4 Essay (AI graded)
  let part4MaxRaw = 0;
  paper.part4Essay.forEach((q, idx) => {
    const sub = essaySubmissions[idx] ?? { imageDataUrl: null, typedNotes: '' };
    const aiRes = essayAiResults[idx];
    const maxPts = q.maxPoints > 0 ? q.maxPoints : PART4_ESSAY_DEFAULT_POINTS;
    part4MaxRaw += maxPts;

    const hasSubmission = Boolean(sub.imageDataUrl || sub.typedNotes.trim());
    const earned = aiRes ? Math.min(maxPts, Math.max(0, aiRes.score)) : 0;
    part4Score += earned;
    if (aiRes && aiRes.status === 'graded') {
      part4GradedCount++;
    }

    const isFullyCorrect = earned >= maxPts - 0.01;
    const isUnanswered = !hasSubmission;
    if (isFullyCorrect) {
      totalCorrectQuestions++;
    } else {
      totalWrongQuestions++;
      if (isUnanswered) totalUnansweredQuestions++;
    }

    allReviews.push({
      key: `p4-${q.id}-${idx}`,
      part: 'part4',
      partLabel: 'Phần IV · Tự luận',
      questionNumber: idx + 1,
      prompt: q.prompt,
      isFullyCorrect,
      isUnanswered,
      earnedPoints: Math.round(earned * 100) / 100,
      maxPoints: maxPts,
      userAnswerDisplay: isUnanswered
        ? 'Chưa nộp bài làm'
        : aiRes?.detectedWork || sub.typedNotes.trim() || 'Đã gửi ảnh bài làm',
      correctAnswerDisplay: `Đạt ${Math.round(earned * 100) / 100} / ${maxPts} đ`,
      explanation: q.solution,
      source: q.source,
      essayImageDataUrl: sub.imageDataUrl,
      essayAiResult: aiRes,
    });
  });

  const part1Max = Math.round(paper.part1Mcq.length * PART1_MCQ_POINTS * 100) / 100;
  const part2Max = Math.round(paper.part2TrueFalse.length * PART2_TF_MAX_POINTS * 100) / 100;
  const part3Max = Math.round(paper.part3ShortAnswer.length * PART3_SA_POINTS * 100) / 100;
  const part4Max = Math.round(part4MaxRaw * 100) / 100;

  const rawEarned = part1Score + part2Score + part3Score + part4Score;
  const rawMax = part1Max + part2Max + part3Max + part4Max;

  // Normalize to 10-point scale cleanly (for standard 12+4+6+4 exam rawMax === 10.0)
  const totalScore10 =
    rawMax > 0 ? Math.round(((rawEarned / rawMax) * 10) * 100) / 100 : 0;

  return {
    paperId: paper.id,
    paperTitle: paper.title,
    totalScore10,
    maxScore10: 10,
    part1Score: Math.round(part1Score * 100) / 100,
    part1Max,
    part1Correct,
    part1Total: paper.part1Mcq.length,
    part2Score: Math.round(part2Score * 100) / 100,
    part2Max,
    part2CorrectStatements,
    part2TotalStatements,
    part3Score: Math.round(part3Score * 100) / 100,
    part3Max,
    part3Correct,
    part3Total: paper.part3ShortAnswer.length,
    part4Score: Math.round(part4Score * 100) / 100,
    part4Max,
    part4GradedCount,
    part4Total: paper.part4Essay.length,
    totalCorrectQuestions,
    totalWrongQuestions,
    totalUnansweredQuestions,
    allReviews,
    wrongReviews: allReviews.filter((r) => !r.isFullyCorrect),
  };
}

