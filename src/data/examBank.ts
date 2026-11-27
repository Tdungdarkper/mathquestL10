import type {
  ExamPaperConfig,
  ExamTerm,
  MathQuestion,
  StructuredExamPaper,
} from '../types/game';
import {
  createSeededRng,
  generateProceduralEssay,
  generateProceduralShortAnswer,
  generateProceduralTrueFalse,
  getExamCatalogEntryById,
} from './examCatalog100';
import { generateUnlimitedQuestion } from './questionGenerator';
import { questionsData } from './questionsData';
import { generateHk2Question, semester2QuestionsData } from './semester2Questions';
import { STRUCTURED_EXAM_BANKS } from './structuredExamContent';

export const EXAM_PAPERS: ExamPaperConfig[] = [
  {
    term: 'gk1',
    title: 'Đề thi Giữa Học Kì 1',
    shortLabel: 'Giữa kì 1',
    scopeDescription:
      'Chương I (Mệnh đề, Tập hợp) · Chương II (BPT & Hệ BPT bậc nhất hai ẩn) · Đầu Chương III',
    sources: ['Sở GD&ĐT Toàn Quốc', 'Ngân hàng đề Toán 10'],
  },
  {
    term: 'ck1',
    title: 'Đề thi Cuối Học Kì 1',
    shortLabel: 'Cuối kì 1',
    scopeDescription:
      'Tổng hợp cả 5 Chương HK1: Logic, BPT, Hệ thức lượng, Vectơ, Thống kê không ghép nhóm',
    sources: ['Sở GD&ĐT Toàn Quốc', 'Ngân hàng đề Toán 10'],
  },
  {
    term: 'gk2',
    title: 'Đề thi Giữa Học Kì 2',
    shortLabel: 'Giữa kì 2',
    scopeDescription:
      'Chương VI (Hàm số bậc hai, Dấu tam thức) · Chương VII (Phương trình đường thẳng)',
    sources: ['Sở GD&ĐT Toàn Quốc', 'Ngân hàng đề Toán 10'],
  },
  {
    term: 'ck2',
    title: 'Đề thi Cuối Học Kì 2',
    shortLabel: 'Cuối kì 2',
    scopeDescription:
      'Tổng hợp HK2: Tam thức bậc hai, OXY (Đường thẳng, Đường tròn, Conic), Tổ hợp & Xác suất',
    sources: ['Sở GD&ĐT Toàn Quốc', 'Ngân hàng đề Toán 10'],
  },
];

export const STANDARD_EXAM_DURATION_MINUTES = 90;

export function getExamPaperConfig(term: ExamTerm): ExamPaperConfig {
  return EXAM_PAPERS.find((e) => e.term === term) ?? EXAM_PAPERS[0];
}

function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = copy[i];
    copy[i] = copy[j];
    copy[j] = t;
  }
  return copy;
}

export function generateExamPaper(params: {
  term: ExamTerm;
  questionCount?: number;
  customQuestions?: readonly MathQuestion[];
  rng?: () => number;
}): MathQuestion[] {
  const { term, questionCount = 12, customQuestions = [], rng = Math.random } = params;

  const hk1Combined = [
    ...questionsData,
    ...customQuestions.filter((q) => ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'].includes(q.chapterId)),
  ];
  const hk2Combined = [
    ...semester2QuestionsData,
    ...customQuestions.filter((q) => ['ch6', 'ch7', 'ch8', 'ch9'].includes(q.chapterId)),
  ];

  let seedPool: MathQuestion[] = [];
  let genFn: () => MathQuestion;

  if (term === 'gk1') {
    const allowedChapters = ['ch1', 'ch2', 'ch3'];
    seedPool = hk1Combined.filter(
      (q) => allowedChapters.includes(q.chapterId) && q.lessonId !== 'bai6'
    );
    genFn = () => {
      const pick = ['bai1', 'bai2', 'bai3', 'bai4', 'bai5'][Math.floor(rng() * 5)];
      return generateUnlimitedQuestion({ lessonId: pick, rng });
    };
  } else if (term === 'ck1') {
    seedPool = hk1Combined;
    genFn = () => generateUnlimitedQuestion({ rng });
  } else if (term === 'gk2') {
    const allowedChapters = ['ch6', 'ch7'];
    seedPool = hk2Combined.filter(
      (q) => q.chapterId === 'ch6' || q.lessonId === 'bai19' || q.lessonId === 'bai20'
    );
    genFn = () => generateHk2Question(allowedChapters, rng);
  } else {
    const allowedChapters = ['ch6', 'ch7', 'ch8', 'ch9'];
    seedPool = hk2Combined;
    genFn = () => generateHk2Question(allowedChapters, rng);
  }

  const shuffledSeeds = shuffle(seedPool, rng);
  const result: MathQuestion[] = [];
  const seenPrompts = new Set<string>();

  for (const q of shuffledSeeds) {
    if (result.length >= questionCount) break;
    if (!seenPrompts.has(q.question)) {
      seenPrompts.add(q.question);
      result.push(q);
    }
  }

  let guard = 0;
  while (result.length < questionCount && guard < 200) {
    guard++;
    const genQ = genFn();
    if (!seenPrompts.has(genQ.question) || guard > 140) {
      seenPrompts.add(genQ.question);
      result.push(genQ);
    }
  }

  return result;
}

export function generateStructuredExamPaper(params: {
  term: ExamTerm;
  examCatalogId?: string | null;
  customQuestions?: readonly MathQuestion[];
  rng?: () => number;
}): StructuredExamPaper {
  const { term, examCatalogId, customQuestions = [], rng: callerRng } = params;
  const catalogEntry = getExamCatalogEntryById(examCatalogId);
  const effectiveTerm: ExamTerm = catalogEntry ? catalogEntry.term : term;
  const rng = callerRng ?? (catalogEntry ? createSeededRng(catalogEntry.seed) : Math.random);

  const config = getExamPaperConfig(effectiveTerm);
  const bank = STRUCTURED_EXAM_BANKS[effectiveTerm];

  const part1Mcq = generateExamPaper({
    term: effectiveTerm,
    questionCount: 12,
    customQuestions,
    rng,
  });

  // Mix curated + procedural for Part II (4), Part III (6), Part IV (4)
  const curatedTf = shuffle(bank.part2TrueFalse, rng);
  const part2TrueFalse = [
    curatedTf[0],
    generateProceduralTrueFalse(effectiveTerm, 0, rng),
    curatedTf[1] ?? generateProceduralTrueFalse(effectiveTerm, 1, rng),
    generateProceduralTrueFalse(effectiveTerm, 1, rng),
  ].slice(0, 4);

  const curatedSa = shuffle(bank.part3ShortAnswer, rng);
  const part3ShortAnswer = [
    curatedSa[0],
    curatedSa[1],
    generateProceduralShortAnswer(effectiveTerm, 0, rng),
    curatedSa[2] ?? generateProceduralShortAnswer(effectiveTerm, 1, rng),
    generateProceduralShortAnswer(effectiveTerm, 1, rng),
    curatedSa[3] ?? generateProceduralShortAnswer(effectiveTerm, 2, rng),
  ].slice(0, 6);

  const curatedEs = shuffle(bank.part4Essay, rng);
  const part4Essay = [
    curatedEs[0],
    generateProceduralEssay(effectiveTerm, 0, rng),
    curatedEs[1] ?? generateProceduralEssay(effectiveTerm, 1, rng),
    curatedEs[2] ?? generateProceduralEssay(effectiveTerm, 2, rng),
  ].slice(0, 4);

  return {
    id: catalogEntry ? catalogEntry.id : `builtin-${effectiveTerm}-${Date.now()}`,
    term: effectiveTerm,
    title: catalogEntry ? catalogEntry.title : config.title,
    shortLabel: catalogEntry ? `Đề ${String(catalogEntry.number).padStart(3, '0')}` : config.shortLabel,
    durationMinutes: STANDARD_EXAM_DURATION_MINUTES,
    scopeDescription: catalogEntry
      ? `${config.scopeDescription} · Năm học ${catalogEntry.year}`
      : config.scopeDescription,
    sources: catalogEntry ? [catalogEntry.sourceLabel] : config.sources,
    isCustomAdmin: false,
    part1Mcq,
    part2TrueFalse,
    part3ShortAnswer,
    part4Essay,
  };
}

export const STRUCTURED_EXAM_RAW_SAMPLE = `ĐỀ THI THỬ TOÁN 10 — CẤU TRÚC 4 PHẦN CHUẨN

PHẦN I. TRẮC NGHIỆM 4 PHƯƠNG ÁN (12 câu)
Câu 1: Cho tập hợp A = {1; 2; 3; 4} và B = {3; 4; 5}. Tập hợp $A \\cap B$ là:
A. {3; 4}
B. {1; 2; 3; 4; 5}
C. {1; 2}
D. {5}
Đáp án: A
Lời giải: Giao của hai tập hợp gồm các phần tử thuộc cả A và B nên $A \\cap B = \\{3; 4\\}$.

Câu 2: Phủ định của mệnh đề "$\\forall x \\in \\mathbb{R}, x^2 + 1 > 0$" là:
A. $\\exists x \\in \\mathbb{R}, x^2 + 1 \\le 0$
B. $\\forall x \\in \\mathbb{R}, x^2 + 1 \\le 0$
C. $\\exists x \\in \\mathbb{R}, x^2 + 1 < 0$
D. $\\exists x \\in \\mathbb{R}, x^2 + 1 > 0$
Đáp án: A
Lời giải: Phủ định của $\\forall$ là $\\exists$, phủ định của $>$ là $\\le$.

PHẦN II. TRẮC NGHIỆM ĐÚNG SAI (4 câu)
Câu 1: Cho hàm số $y = x^2 - 2x - 3$.
a) Đồ thị hàm số có đỉnh $I(1; -4)$. (Đúng)
b) Hàm số đồng biến trên khoảng $(-\\infty; 1)$. (Sai)
c) Đồ thị cắt trục hoành tại hai điểm $(-1; 0)$ và $(3; 0)$. (Đúng)
d) Giá trị nhỏ nhất của hàm số bằng $-4$. (Đúng)
Lời giải: Hoành độ đỉnh $x_I = 1$, $y_I = -4$. Với $a=1>0$ hàm số nghịch biến trên $(-\\infty; 1)$ và đồng biến trên $(1; +\\infty)$.

PHẦN III. TRẢ LỜI NGẮN (6 câu)
Câu 1: Cho tam giác ABC có $AB = 3, AC = 4, \\widehat{A} = 90^\\circ$. Tính độ dài BC.
Đáp án: 5
Lời giải: Theo định lí Pytago, $BC = \\sqrt{3^2 + 4^2} = 5$.

PHẦN IV. TỰ LUẬN (4 câu)
Câu 1: Giải bất phương trình $x^2 - 5x + 6 \\le 0$.
Lời giải: Tam thức có hai nghiệm $x = 2$ và $x = 3$, hệ số $a = 1 > 0$ nên $x^2 - 5x + 6 \\le 0 \\Leftrightarrow x \\in [2; 3]$.`;
