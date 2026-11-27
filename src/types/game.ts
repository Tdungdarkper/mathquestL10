export type Difficulty = 'NhanBiet' | 'ThongHieu' | 'VanDung';

export type GameMode = 'practice' | 'boss_rush' | 'versus' | 'exam' | 'lectures';

export type GameState = 'title' | 'playing' | 'paused' | 'gameover';

export type BossHpScale = 'standard' | 'quick';

export type ExamTerm = 'gk1' | 'ck1' | 'gk2' | 'ck2';

export type ExamPartKind = 'part1' | 'part2' | 'part3' | 'part4';

export interface ExamPaperConfig {
  term: ExamTerm;
  title: string;
  shortLabel: string;
  scopeDescription: string;
  sources: string[];
}

export interface ExamCatalogEntry {
  id: string;
  number: number;
  term: ExamTerm;
  title: string;
  sourceLabel: string;
  year: string;
  seed: number;
}

export interface LectureExample {
  title: string;
  problem: string;
  solution: string;
}

export interface LessonLecture {
  id: string;
  chapterId: string;
  chapterTitle: string;
  semester: 1 | 2;
  lessonNumber: number;
  title: string;
  summary: string;
  keyFormulas: { title: string; content: string }[];
  methods: string[];
  examples: LectureExample[];
}

export interface Lesson {
  id: string;
  chapterId: string;
  number: number;
  title: string;
  topics: string;
}

export interface BossProfile {
  id: string;
  name: string;
  title: string;
  maxHp: number;
  portraitUrl: string;
  accentHex: string;
  signatureSkill: string;
}

export interface Chapter {
  id: string;
  numberRoman: string;
  title: string;
  boss: BossProfile;
  lessons: Lesson[];
}

export interface MathQuestion {
  id: string;
  chapterId: string;
  lessonId: string;
  difficulty: Difficulty;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  source?: string;
}

export interface TrueFalseStatement {
  label: 'a' | 'b' | 'c' | 'd';
  text: string;
  isTrue: boolean;
  explanation: string;
}

export interface TrueFalseQuestion {
  id: string;
  prompt: string;
  statements: [
    TrueFalseStatement,
    TrueFalseStatement,
    TrueFalseStatement,
    TrueFalseStatement,
  ];
  explanation: string;
  source?: string;
  difficulty?: Difficulty;
}

export interface ShortAnswerQuestion {
  id: string;
  prompt: string;
  correctAnswer: string;
  acceptedAnswers?: string[];
  unitHint?: string;
  explanation: string;
  source?: string;
  difficulty?: Difficulty;
}

export interface EssayQuestion {
  id: string;
  prompt: string;
  maxPoints: number;
  solution: string;
  rubric?: string;
  source?: string;
  difficulty?: Difficulty;
}

export interface StructuredExamPaper {
  id: string;
  term: ExamTerm | 'custom';
  title: string;
  shortLabel: string;
  durationMinutes: number;
  scopeDescription: string;
  sources: string[];
  isCustomAdmin?: boolean;
  createdAt?: string;
  part1Mcq: MathQuestion[];
  part2TrueFalse: TrueFalseQuestion[];
  part3ShortAnswer: ShortAnswerQuestion[];
  part4Essay: EssayQuestion[];
}

export interface EssaySubmissionItem {
  imageDataUrl: string | null;
  typedNotes: string;
}

export interface EssayAiGradeResult {
  questionId: string;
  questionNumber: number;
  maxPoints: number;
  score: number;
  status: 'graded' | 'unanswered' | 'error';
  feedback: string;
  stepBreakdown: string[];
  detectedWork?: string;
  errorMessage?: string;
}

export interface ExamItemReview {
  key: string;
  part: ExamPartKind;
  partLabel: string;
  questionNumber: number;
  prompt: string;
  isFullyCorrect: boolean;
  isUnanswered: boolean;
  earnedPoints: number;
  maxPoints: number;
  userAnswerDisplay: string;
  correctAnswerDisplay: string;
  explanation: string;
  source?: string;
  essayImageDataUrl?: string | null;
  essayAiResult?: EssayAiGradeResult;
  subItems?: Array<{
    label: string;
    text: string;
    userChoice: boolean | null;
    correctChoice: boolean;
    isCorrect: boolean;
    explanation: string;
  }>;
}

export interface StructuredExamSummary {
  paperId: string;
  paperTitle: string;
  totalScore10: number;
  maxScore10: number;
  part1Score: number;
  part1Max: number;
  part1Correct: number;
  part1Total: number;
  part2Score: number;
  part2Max: number;
  part2CorrectStatements: number;
  part2TotalStatements: number;
  part3Score: number;
  part3Max: number;
  part3Correct: number;
  part3Total: number;
  part4Score: number;
  part4Max: number;
  part4GradedCount: number;
  part4Total: number;
  totalCorrectQuestions: number;
  totalWrongQuestions: number;
  totalUnansweredQuestions: number;
  allReviews: ExamItemReview[];
  wrongReviews: ExamItemReview[];
}

export interface WrongAnswerRecord {
  questionNumber: number;
  question: MathQuestion;
  selectedOptionIndex: number | null;
  timedOut: boolean;
}

export interface FloatingDamage {
  id: number;
  text: string;
  target: 'boss' | 'player' | 'p1' | 'p2';
  tone: 'hit' | 'crit' | 'heal' | 'counter';
}

export interface BattleMetrics {
  victory: boolean;
  mode: GameMode;
  bossName: string;
  bossHpRemaining: number;
  bossMaxHp: number;
  playerHpRemaining: number;
  questionsAnswered: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount?: number;
  examScore10?: number;
  examTermLabel?: string;
  structuredExamSummary?: StructuredExamSummary;
  wrongHistory: WrongAnswerRecord[];
  maxCombo: number;
  totalDamageDealt: number;
  elapsedSeconds: number;
  stagesCleared: number;
  totalStages: number;
  winnerLabel?: string;
  p1Score?: number;
  p2Score?: number;
}
