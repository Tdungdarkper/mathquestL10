import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_CORRECT_DAMAGE,
  applyBurstHeal,
  calculatePlayerDamage,
  compareShortAnswers,
  getEndlessQuestionAt,
  getScaledBossHp,
  getTimeLimitForDifficulty,
  gradeExamSubmission,
  gradeStructuredExam,
  scoreTrueFalseQuestion,
  selectQuestionsForSession,
  validateCustomQuestionsJson,
} from './rules';
import { padStructuredExamPaper, parseStructuredExamText } from './examParser';
import { questionsData } from '../data/questionsData';
import { generateQuestionForLesson } from '../data/questionGenerator';
import {
  EXAM_PAPERS,
  STRUCTURED_EXAM_RAW_SAMPLE,
  generateExamPaper,
  generateStructuredExamPaper,
} from '../data/examBank';
import { CATALOG_100_EXAMS } from '../data/examCatalog100';
import { LECTURES_DATA, getLectureById } from '../data/lecturesData';
import { generateHk2Question, semester2QuestionsData } from '../data/semester2Questions';

test('difficulty time limits match 20s / 30s / 45s specification', () => {
  assert.equal(getTimeLimitForDifficulty('NhanBiet'), 20);
  assert.equal(getTimeLimitForDifficulty('ThongHieu'), 30);
  assert.equal(getTimeLimitForDifficulty('VanDung'), 45);
});

test('calculatePlayerDamage subtracts 2 HP per correct answer (4 HP on Combo x2 burst)', () => {
  const normal = calculatePlayerDamage({
    difficulty: 'NhanBiet',
    timeRemaining: 15,
    timeLimit: 20,
    burstDoubleActive: false,
  });
  const burst = calculatePlayerDamage({
    difficulty: 'VanDung',
    timeRemaining: 30,
    timeLimit: 45,
    burstDoubleActive: true,
  });

  assert.equal(BOSS_CORRECT_DAMAGE, 2);
  assert.equal(normal.damage, 2);
  assert.equal(burst.damage, 4);
  assert.equal(burst.isCrit, true);
});

test('getScaledBossHp supports standard and quick boss HP modes', () => {
  assert.equal(getScaledBossHp(220, 'standard'), 220);
  assert.equal(getScaledBossHp(220, 'quick'), 22);
});

test('applyBurstHeal caps at max player HP', () => {
  assert.equal(applyBurstHeal(70), 85);
  assert.equal(applyBurstHeal(95), 100);
});

test('questionsData and semester2QuestionsData have valid options and source tags', () => {
  for (let i = 1; i <= 14; i++) {
    const lessonQuestions = questionsData.filter((q) => q.lessonId === `bai${i}`);
    assert.ok(lessonQuestions.length >= 3, `Lesson bai${i} should have >= 3 questions`);
  }
  assert.ok(semester2QuestionsData.length >= 12);
  assert.ok(semester2QuestionsData.every((q) => q.options.length === 4 && Boolean(q.source)));
});

test('procedural generators produce valid 4-option questions for HK1 and HK2', () => {
  for (let i = 1; i <= 14; i++) {
    const q = generateQuestionForLesson(`bai${i}`);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
  }
  for (const ch of ['ch6', 'ch7', 'ch8', 'ch9']) {
    const q2 = generateHk2Question([ch]);
    assert.equal(q2.chapterId, ch);
    assert.equal(q2.options.length, 4);
    assert.equal(new Set(q2.options).size, 4);
  }
});

test('generateStructuredExamPaper builds 12 MCQ + 4 True/False + 6 Short Answer + 4 Essay for all 4 terms', () => {
  for (const term of ['gk1', 'ck1', 'gk2', 'ck2'] as const) {
    const paper = generateStructuredExamPaper({ term });
    assert.equal(paper.part1Mcq.length, 12, `${term} part1 should have 12 MCQ`);
    assert.equal(paper.part2TrueFalse.length, 4, `${term} part2 should have 4 TF`);
    assert.ok(paper.part2TrueFalse.every((q) => q.statements.length === 4));
    assert.equal(paper.part3ShortAnswer.length, 6, `${term} part3 should have 6 Short Answer`);
    assert.equal(paper.part4Essay.length, 4, `${term} part4 should have 4 Essay`);
  }
});

test('scoreTrueFalseQuestion and compareShortAnswers follow Vietnamese exam scoring rules', () => {
  assert.equal(scoreTrueFalseQuestion(0), 0);
  assert.equal(scoreTrueFalseQuestion(1), 0.1);
  assert.equal(scoreTrueFalseQuestion(2), 0.2);
  assert.equal(scoreTrueFalseQuestion(3), 0.3);
  assert.equal(scoreTrueFalseQuestion(4), 0.5);

  assert.equal(compareShortAnswers('1.5', '1.5', ['3/2']), true);
  assert.equal(compareShortAnswers('1,5', '1.5'), true);
  assert.equal(compareShortAnswers('3/2', '1.5'), true);
  assert.equal(compareShortAnswers(' -12 ', '-12'), true);
  assert.equal(compareShortAnswers('99', '-12'), false);
});

test('gradeStructuredExam calculates exact 10-point score across all 4 parts', () => {
  const paper = generateStructuredExamPaper({ term: 'gk1' });

  // Perfect Part I (3.0), Part II (2.0), Part III (3.0), and half marks on Part IV (1.0 / 2.0) => 9.0 / 10
  const part1Answers = paper.part1Mcq.map((q) => q.correctIndex);
  const part2Answers = paper.part2TrueFalse.map(
    (q) =>
      q.statements.map((s) => s.isTrue) as [
        boolean | null,
        boolean | null,
        boolean | null,
        boolean | null,
      ]
  );
  const part3Answers = paper.part3ShortAnswer.map((q) => q.correctAnswer);
  const essaySubmissions = paper.part4Essay.map(() => ({
    imageDataUrl: 'data:image/jpeg;base64,/9j/4AAQ',
    typedNotes: 'Bài làm',
  }));
  const essayAiResults = paper.part4Essay.map((q, idx) => ({
    questionId: q.id,
    questionNumber: idx + 1,
    maxPoints: q.maxPoints,
    score: idx < 2 ? 0.5 : 0, // 1.0 total out of 2.0
    status: 'graded' as const,
    feedback: 'AI đã chấm',
    stepBreakdown: ['Bước 1 đúng'],
  }));

  const summary = gradeStructuredExam({
    paper,
    part1Answers,
    part2Answers,
    part3Answers,
    essaySubmissions,
    essayAiResults,
  });

  assert.equal(summary.part1Score, 3);
  assert.equal(summary.part2Score, 2);
  assert.equal(summary.part3Score, 3);
  assert.equal(summary.part4Score, 1);
  assert.equal(summary.totalScore10, 9);
  assert.equal(summary.totalCorrectQuestions, 24);
  assert.equal(summary.totalWrongQuestions, 2);
  assert.equal(summary.wrongReviews.length, 2);
});

test('parseStructuredExamText and padStructuredExamPaper convert raw exam text into full 12+4+6+4 exam', () => {
  const parsed = parseStructuredExamText(STRUCTURED_EXAM_RAW_SAMPLE, {
    title: 'Đề Admin Test',
    term: 'gk1',
    durationMinutes: 90,
  });
  assert.equal(parsed.ok, true);
  assert.ok(parsed.paper);
  assert.equal(parsed.stats?.part1, 2);
  assert.equal(parsed.stats?.part2, 1);
  assert.equal(parsed.stats?.part3, 1);
  assert.equal(parsed.stats?.part4, 1);

  const padded = padStructuredExamPaper(parsed.paper, 'gk1');
  assert.equal(padded.part1Mcq.length, 12);
  assert.equal(padded.part2TrueFalse.length, 4);
  assert.equal(padded.part3ShortAnswer.length, 6);
  assert.equal(padded.part4Essay.length, 4);
  assert.equal(padded.part1Mcq[0].question.includes('{1; 2; 3; 4}'), true);
});

test('gradeExamSubmission legacy helper still computes 10-point score cleanly', () => {
  const paper = generateExamPaper({ term: 'gk1', questionCount: 15 });
  const answers = paper.map((q, idx) => {
    if (idx < 10) return q.correctIndex;
    if (idx < 13) return (q.correctIndex + 1) % 4;
    return null;
  });
  const graded = gradeExamSubmission(paper, answers);
  assert.equal(graded.correctCount, 10);
  assert.equal(graded.wrongCount, 5);
  assert.equal(graded.unansweredCount, 2);
  assert.equal(graded.score10, 6.67);
});

test('getEndlessQuestionAt never runs out past curated deck length', () => {
  const deck = selectQuestionsForSession({
    allQuestions: questionsData,
    mode: 'practice',
    chapterId: 'ch1',
    lessonId: 'bai1',
  });
  for (let cursor = 0; cursor < 25; cursor++) {
    const q = getEndlessQuestionAt({
      cursor,
      initialDeck: deck,
      mode: 'practice',
      chapterId: 'ch1',
      lessonId: 'bai1',
    });
    assert.equal(q.lessonId, 'bai1');
    assert.equal(q.options.length, 4);
  }
});

test('validateCustomQuestionsJson accepts valid payload and rejects malformed input', () => {
  const validPayload = JSON.stringify([
    {
      chapterId: 'ch4',
      lessonId: 'bai10',
      difficulty: 'ThongHieu',
      question: 'Tính tọa độ $2\\vec{a}$ với $\\vec{a}=(1;2)$.',
      options: ['$(2;4)$', '$(1;4)$', '$(2;2)$', '$(3;4)$'],
      correctIndex: 0,
      explanation: 'Nhân từng tọa độ với 2.',
    },
  ]);

  const okRes = validateCustomQuestionsJson(validPayload);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.questions.length, 1);

  const badRes = validateCustomQuestionsJson('{invalid json');
  assert.equal(badRes.ok, false);
  assert.ok(badRes.error);
});

test('CATALOG_100_EXAMS provides 100 distinct exams (25 per term) without removed reference strings', () => {
  assert.equal(CATALOG_100_EXAMS.length, 100);
  const ids = new Set(CATALOG_100_EXAMS.map((e) => e.id));
  const numbers = new Set(CATALOG_100_EXAMS.map((e) => e.number));
  assert.equal(ids.size, 100);
  assert.equal(numbers.size, 100);

  for (const term of ['gk1', 'ck1', 'gk2', 'ck2'] as const) {
    const count = CATALOG_100_EXAMS.filter((e) => e.term === term).length;
    assert.equal(count, 25, `${term} should have 25 catalog exams`);
  }

  for (const cfg of EXAM_PAPERS) {
    const joined = cfg.sources.join(' ');
    assert.equal(joined.includes('Chu Văn An'), false);
    assert.equal(joined.includes('Yên Hòa'), false);
    assert.equal(joined.includes('Bắc Ninh'), false);
  }

  const p1 = generateStructuredExamPaper({ term: 'gk1', examCatalogId: 'gk1-01' });
  const p2 = generateStructuredExamPaper({ term: 'gk1', examCatalogId: 'gk1-02' });
  assert.equal(p1.part1Mcq.length, 12);
  assert.equal(p1.part2TrueFalse.length, 4);
  assert.equal(p1.part3ShortAnswer.length, 6);
  assert.equal(p1.part4Essay.length, 4);
  assert.notEqual(p1.title, p2.title);
  assert.notEqual(
    p1.part3ShortAnswer.map((q) => q.prompt).join('|'),
    p2.part3ShortAnswer.map((q) => q.prompt).join('|')
  );
});

test('LECTURES_DATA covers all 9 chapters and 27 Grade 10 KNTT lessons with formulas and worked examples', () => {
  assert.equal(LECTURES_DATA.length, 27);
  const chapters = new Set(LECTURES_DATA.map((l) => l.chapterId));
  assert.equal(chapters.size, 9);

  for (let i = 1; i <= 27; i++) {
    const lec = getLectureById(`bai${i}`);
    assert.ok(lec, `Missing lecture bai${i}`);
    assert.ok(lec.summary.length > 20);
    assert.ok(lec.keyFormulas.length >= 2);
    assert.ok(lec.methods.length >= 1);
    assert.ok(lec.examples.length >= 2);
  }
});
