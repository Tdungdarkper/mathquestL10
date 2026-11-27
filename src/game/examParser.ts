import { generateExamPaper } from '../data/examBank';
import { STRUCTURED_EXAM_BANKS } from '../data/structuredExamContent';
import type {
  Difficulty,
  EssayQuestion,
  ExamTerm,
  MathQuestion,
  ShortAnswerQuestion,
  StructuredExamPaper,
  TrueFalseQuestion,
  TrueFalseStatement,
} from '../types/game';

export interface StructuredExamParseResult {
  ok: boolean;
  paper?: StructuredExamPaper;
  error?: string;
  stats?: {
    part1: number;
    part2: number;
    part3: number;
    part4: number;
  };
}

const VALID_DIFFICULTIES = new Set<string>(['NhanBiet', 'ThongHieu', 'VanDung']);

function asDifficulty(v: unknown, fallback: Difficulty = 'ThongHieu'): Difficulty {
  return typeof v === 'string' && VALID_DIFFICULTIES.has(v) ? (v as Difficulty) : fallback;
}

function asNonEmptyString(v: unknown, fallback = ''): string {
  return typeof v === 'string' && v.trim() ? v.trim() : fallback;
}

export function validateStructuredExamJson(
  rawText: string,
  overrides?: {
    title?: string;
    term?: ExamTerm | 'custom';
    durationMinutes?: number;
  }
): StructuredExamParseResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: 'Vui lòng nhập nội dung JSON đề thi.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Cú pháp JSON không hợp lệ. Kiểm tra lại dấu ngoặc và dấu phẩy.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'JSON đề thi phải là một object chứa part1Mcq, part2TrueFalse, part3ShortAnswer, part4Essay.' };
  }

  const obj = parsed as Record<string, unknown>;
  const rawPart1 = Array.isArray(obj.part1Mcq) ? obj.part1Mcq : [];
  const rawPart2 = Array.isArray(obj.part2TrueFalse) ? obj.part2TrueFalse : [];
  const rawPart3 = Array.isArray(obj.part3ShortAnswer) ? obj.part3ShortAnswer : [];
  const rawPart4 = Array.isArray(obj.part4Essay) ? obj.part4Essay : [];

  const part1Mcq: MathQuestion[] = [];
  for (let i = 0; i < rawPart1.length; i++) {
    const item = rawPart1[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') continue;
    const question = asNonEmptyString(item.question ?? item.prompt);
    const options = Array.isArray(item.options) ? item.options.map((o) => String(o)) : [];
    if (!question || options.length !== 4) {
      return {
        ok: false,
        error: `Phần I - Câu ${i + 1} cần có nội dung câu hỏi và đúng 4 phương án A, B, C, D.`,
      };
    }
    const correctIndex =
      typeof item.correctIndex === 'number' && [0, 1, 2, 3].includes(item.correctIndex)
        ? (item.correctIndex as 0 | 1 | 2 | 3)
        : 0;
    part1Mcq.push({
      id: asNonEmptyString(item.id, `adm-p1-${Date.now()}-${i}`),
      chapterId: asNonEmptyString(item.chapterId, 'ch1'),
      lessonId: asNonEmptyString(item.lessonId, 'bai1'),
      difficulty: asDifficulty(item.difficulty, 'NhanBiet'),
      question,
      options: [options[0], options[1], options[2], options[3]],
      correctIndex,
      explanation: asNonEmptyString(
        item.explanation,
        'Đối chiếu công thức trọng tâm Toán 10 theo đáp án đúng.'
      ),
      source: asNonEmptyString(item.source, 'Đề thi Admin nạp'),
    });
  }

  const labels: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
  const part2TrueFalse: TrueFalseQuestion[] = [];
  for (let i = 0; i < rawPart2.length; i++) {
    const item = rawPart2[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') continue;
    const prompt = asNonEmptyString(item.prompt ?? item.question);
    const rawStatements = Array.isArray(item.statements) ? item.statements : [];
    if (!prompt || rawStatements.length !== 4) {
      return {
        ok: false,
        error: `Phần II - Câu ${i + 1} cần có đề bài và đúng 4 ý a, b, c, d.`,
      };
    }
    const mapped = rawStatements.map((st, idx): TrueFalseStatement => {
      const s = (st ?? {}) as Record<string, unknown>;
      return {
        label: labels[idx],
        text: asNonEmptyString(s.text, `Ý ${labels[idx]}`),
        isTrue: Boolean(s.isTrue),
        explanation: asNonEmptyString(s.explanation, 'Xem lời giải tổng quát của câu.'),
      };
    });
    part2TrueFalse.push({
      id: asNonEmptyString(item.id, `adm-p2-${Date.now()}-${i}`),
      prompt,
      statements: [mapped[0], mapped[1], mapped[2], mapped[3]],
      explanation: asNonEmptyString(item.explanation, 'Kiểm tra từng mệnh đề a, b, c, d dựa trên giả thiết đề bài.'),
      source: asNonEmptyString(item.source, 'Đề thi Admin nạp'),
      difficulty: asDifficulty(item.difficulty, 'ThongHieu'),
    });
  }

  const part3ShortAnswer: ShortAnswerQuestion[] = [];
  for (let i = 0; i < rawPart3.length; i++) {
    const item = rawPart3[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') continue;
    const prompt = asNonEmptyString(item.prompt ?? item.question);
    const correctAnswer = asNonEmptyString(item.correctAnswer ?? item.answer);
    if (!prompt || !correctAnswer) {
      return {
        ok: false,
        error: `Phần III - Câu ${i + 1} cần có câu hỏi và đáp án trả lời ngắn (correctAnswer).`,
      };
    }
    const acceptedAnswers = Array.isArray(item.acceptedAnswers)
      ? item.acceptedAnswers.map((a) => String(a).trim()).filter(Boolean)
      : undefined;
    part3ShortAnswer.push({
      id: asNonEmptyString(item.id, `adm-p3-${Date.now()}-${i}`),
      prompt,
      correctAnswer,
      acceptedAnswers,
      unitHint: typeof item.unitHint === 'string' ? item.unitHint.trim() : undefined,
      explanation: asNonEmptyString(item.explanation, `Đáp số đúng là ${correctAnswer}.`),
      source: asNonEmptyString(item.source, 'Đề thi Admin nạp'),
      difficulty: asDifficulty(item.difficulty, 'ThongHieu'),
    });
  }

  const part4Essay: EssayQuestion[] = [];
  for (let i = 0; i < rawPart4.length; i++) {
    const item = rawPart4[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') continue;
    const prompt = asNonEmptyString(item.prompt ?? item.question);
    if (!prompt) {
      return { ok: false, error: `Phần IV - Câu ${i + 1} thiếu đề bài tự luận.` };
    }
    const maxPoints =
      typeof item.maxPoints === 'number' && item.maxPoints > 0 && item.maxPoints <= 10
        ? item.maxPoints
        : 0.5;
    part4Essay.push({
      id: asNonEmptyString(item.id, `adm-p4-${Date.now()}-${i}`),
      prompt,
      maxPoints,
      solution: asNonEmptyString(
        item.solution ?? item.explanation,
        'Trình bày đầy đủ các bước biến đổi và kết luận bài toán.'
      ),
      rubric: typeof item.rubric === 'string' ? item.rubric.trim() : undefined,
      source: asNonEmptyString(item.source, 'Đề thi Admin nạp'),
      difficulty: asDifficulty(item.difficulty, 'VanDung'),
    });
  }

  const totalCount = part1Mcq.length + part2TrueFalse.length + part3ShortAnswer.length + part4Essay.length;
  if (totalCount === 0) {
    return {
      ok: false,
      error: 'Đề thi phải chứa ít nhất 1 câu hỏi ở một trong 4 phần.',
    };
  }

  const term = overrides?.term ?? (obj.term as ExamTerm | 'custom') ?? 'custom';
  const title = asNonEmptyString(overrides?.title ?? obj.title, 'Đề thi Toán 10 (Admin nạp)');
  const durationMinutes =
    overrides?.durationMinutes ??
    (typeof obj.durationMinutes === 'number' && obj.durationMinutes >= 5 && obj.durationMinutes <= 180
      ? obj.durationMinutes
      : 90);

  const paper: StructuredExamPaper = {
    id: asNonEmptyString(obj.id, `custom-exam-${Date.now()}`),
    term,
    title,
    shortLabel: asNonEmptyString(obj.shortLabel, title.slice(0, 24)),
    durationMinutes,
    scopeDescription: asNonEmptyString(
      obj.scopeDescription,
      `Đề thi chuyển hóa trực tuyến · ${part1Mcq.length} TN · ${part2TrueFalse.length} Đ/S · ${part3ShortAnswer.length} TLN · ${part4Essay.length} Tự luận`
    ),
    sources: Array.isArray(obj.sources)
      ? obj.sources.map((s) => String(s)).filter(Boolean)
      : ['Đề thi do Admin cung cấp'],
    isCustomAdmin: true,
    createdAt: new Date().toISOString(),
    part1Mcq,
    part2TrueFalse,
    part3ShortAnswer,
    part4Essay,
  };

  return {
    ok: true,
    paper,
    stats: {
      part1: part1Mcq.length,
      part2: part2TrueFalse.length,
      part3: part3ShortAnswer.length,
      part4: part4Essay.length,
    },
  };
}

/**
 * Deterministic parser for structured Vietnamese 4-part exam text
 * (PHẦN I / PHẦN II / PHẦN III / PHẦN IV).
 */
export function parseStructuredExamText(
  rawText: string,
  options?: {
    title?: string;
    term?: ExamTerm | 'custom';
    durationMinutes?: number;
  }
): StructuredExamParseResult {
  const text = rawText.replace(/\r\n/g, '\n').trim();
  if (!text) {
    return { ok: false, error: 'Vui lòng dán nội dung văn bản đề thi.' };
  }

  // If user pasted JSON directly, route to JSON validator
  if (text.startsWith('{')) {
    return validateStructuredExamJson(text, options);
  }

  const lines = text.split('\n');
  let activePart: 1 | 2 | 3 | 4 = 1;
  const partBlocks: Record<1 | 2 | 3 | 4, string[]> = { 1: [], 2: [], 3: [], 4: [] };

  for (const line of lines) {
    const upper = line.trim().toUpperCase();
    if (/^PHẦN\s*(I|1)\b/.test(upper) || /^I\.\s*TRẮC NGHIỆM/.test(upper)) {
      activePart = 1;
      continue;
    }
    if (/^PHẦN\s*(II|2)\b/.test(upper) || /^II\.\s*(TRẮC NGHIỆM\s*)?ĐÚNG/.test(upper)) {
      activePart = 2;
      continue;
    }
    if (/^PHẦN\s*(III|3)\b/.test(upper) || /^III\.\s*TRẢ LỜI NGẮN/.test(upper)) {
      activePart = 3;
      continue;
    }
    if (/^PHẦN\s*(IV|4)\b/.test(upper) || /^IV\.\s*TỰ LUẬN/.test(upper)) {
      activePart = 4;
      continue;
    }
    partBlocks[activePart].push(line);
  }

  const splitQuestionBlocks = (blockLines: string[]): string[] => {
    const joined = blockLines.join('\n').trim();
    if (!joined) return [];
    const chunks = joined.split(/\n(?=(?:Câu|Bài)\s*\d+\s*[:.)])/i);
    return chunks.map((c) => c.trim()).filter(Boolean);
  };

  const part1Mcq: MathQuestion[] = [];
  for (const [idx, chunk] of splitQuestionBlocks(partBlocks[1]).entries()) {
    const cleanChunk = chunk.replace(/^(?:Câu|Bài)\s*\d+\s*[:.)]\s*/i, '');
    const optAMatch = cleanChunk.search(/\n?\s*A\.\s*/);
    if (optAMatch === -1) continue;
    const stem = cleanChunk.slice(0, optAMatch).trim();
    const rest = cleanChunk.slice(optAMatch);

    const optMatch = rest.match(
      /A\.\s*([\s\S]*?)\n\s*B\.\s*([\s\S]*?)\n\s*C\.\s*([\s\S]*?)\n\s*D\.\s*([\s\S]*?)(?=\n\s*(?:Đáp án|Lời giải|$)|$)/i
    );
    if (!optMatch) continue;

    const ansMatch = rest.match(/Đáp án\s*[:\-]\s*([A-D])/i);
    const expMatch = rest.match(/Lời giải\s*[:\-]\s*([\s\S]*)$/i);
    const letterMap: Record<string, 0 | 1 | 2 | 3> = { A: 0, B: 1, C: 2, D: 3 };
    const correctIndex = ansMatch ? letterMap[ansMatch[1].toUpperCase()] ?? 0 : 0;

    part1Mcq.push({
      id: `txt-p1-${Date.now()}-${idx}`,
      chapterId: 'ch1',
      lessonId: 'bai1',
      difficulty: 'ThongHieu',
      question: stem,
      options: [
        optMatch[1].trim(),
        optMatch[2].trim(),
        optMatch[3].trim(),
        optMatch[4].trim(),
      ],
      correctIndex,
      explanation: expMatch ? expMatch[1].trim() : 'Đối chiếu công thức Toán 10 để kiểm tra đáp án.',
      source: 'Đề thi Admin chuyển hóa',
    });
  }

  const part2TrueFalse: TrueFalseQuestion[] = [];
  const tfLabels: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
  for (const [idx, chunk] of splitQuestionBlocks(partBlocks[2]).entries()) {
    const cleanChunk = chunk.replace(/^(?:Câu|Bài)\s*\d+\s*[:.)]\s*/i, '');
    const firstStmtPos = cleanChunk.search(/\n\s*a[).]\s*/i);
    if (firstStmtPos === -1) continue;
    const stem = cleanChunk.slice(0, firstStmtPos).trim();
    const rest = cleanChunk.slice(firstStmtPos);
    const expMatch = rest.match(/\n\s*Lời giải\s*[:\-]\s*([\s\S]*)$/i);
    const stmtsBody = expMatch ? rest.slice(0, expMatch.index) : rest;

    const stmts: TrueFalseStatement[] = [];
    for (let sIdx = 0; sIdx < 4; sIdx++) {
      const label = tfLabels[sIdx];
      const nextLabel = tfLabels[sIdx + 1];
      const pattern = nextLabel
        ? new RegExp(`${label}[).]\\s*([\\s\\S]*?)(?=\\n\\s*${nextLabel}[).])`, 'i')
        : new RegExp(`${label}[).]\\s*([\\s\\S]*)$`, 'i');
      const m = stmtsBody.match(pattern);
      let rawStmt = m ? m[1].trim() : `Ý ${label}`;
      let isTrue = true;
      if (/\((Sai|S)\)\s*$/i.test(rawStmt)) {
        isTrue = false;
        rawStmt = rawStmt.replace(/\((Sai|S)\)\s*$/i, '').trim();
      } else if (/\((Đúng|Đ)\)\s*$/i.test(rawStmt)) {
        isTrue = true;
        rawStmt = rawStmt.replace(/\((Đúng|Đ)\)\s*$/i, '').trim();
      }
      stmts.push({
        label,
        text: rawStmt,
        isTrue,
        explanation: expMatch ? expMatch[1].trim() : `Khẳng định ${label}) là ${isTrue ? 'Đúng' : 'Sai'}.`,
      });
    }

    part2TrueFalse.push({
      id: `txt-p2-${Date.now()}-${idx}`,
      prompt: stem,
      statements: [stmts[0], stmts[1], stmts[2], stmts[3]],
      explanation: expMatch ? expMatch[1].trim() : 'Xét tính đúng sai cho từng mệnh đề a, b, c, d.',
      source: 'Đề thi Admin chuyển hóa',
      difficulty: 'ThongHieu',
    });
  }

  const part3ShortAnswer: ShortAnswerQuestion[] = [];
  for (const [idx, chunk] of splitQuestionBlocks(partBlocks[3]).entries()) {
    const cleanChunk = chunk.replace(/^(?:Câu|Bài)\s*\d+\s*[:.)]\s*/i, '');
    const ansMatch = cleanChunk.match(/\n\s*(?:Đáp án|Đáp số)\s*[:\-]\s*([^\n]+)/i);
    const expMatch = cleanChunk.match(/\n\s*Lời giải\s*[:\-]\s*([\s\S]*)$/i);
    const promptEnd = ansMatch?.index ?? expMatch?.index ?? cleanChunk.length;
    const prompt = cleanChunk.slice(0, promptEnd).trim();
    const correctAnswer = ansMatch ? ansMatch[1].trim() : '0';
    if (!prompt) continue;

    part3ShortAnswer.push({
      id: `txt-p3-${Date.now()}-${idx}`,
      prompt,
      correctAnswer,
      explanation: expMatch ? expMatch[1].trim() : `Đáp số: ${correctAnswer}.`,
      source: 'Đề thi Admin chuyển hóa',
      difficulty: 'ThongHieu',
    });
  }

  const part4Essay: EssayQuestion[] = [];
  for (const [idx, chunk] of splitQuestionBlocks(partBlocks[4]).entries()) {
    const cleanChunk = chunk.replace(/^(?:Câu|Bài)\s*\d+\s*[:.)]\s*/i, '');
    const expMatch = cleanChunk.match(/\n\s*(?:Lời giải|Hướng dẫn chấm)\s*[:\-]\s*([\s\S]*)$/i);
    const prompt = (expMatch ? cleanChunk.slice(0, expMatch.index) : cleanChunk).trim();
    if (!prompt) continue;

    part4Essay.push({
      id: `txt-p4-${Date.now()}-${idx}`,
      prompt,
      maxPoints: 0.5,
      solution: expMatch
        ? expMatch[1].trim()
        : 'Trình bày chi tiết lập luận và kết luận bài toán.',
      source: 'Đề thi Admin chuyển hóa',
      difficulty: 'VanDung',
    });
  }

  const total = part1Mcq.length + part2TrueFalse.length + part3ShortAnswer.length + part4Essay.length;
  if (total === 0) {
    return {
      ok: false,
      error:
        'Không nhận diện được cấu trúc PHẦN I / II / III / IV. Hãy dùng nút "Chuyển hóa bằng AI" hoặc chèn mẫu chuẩn.',
    };
  }

  const term = options?.term ?? 'custom';
  const title = asNonEmptyString(options?.title, 'Đề thi Toán 10 (Admin chuyển hóa)');
  const durationMinutes = options?.durationMinutes ?? 90;

  return {
    ok: true,
    paper: {
      id: `custom-exam-${Date.now()}`,
      term,
      title,
      shortLabel: title.slice(0, 24),
      durationMinutes,
      scopeDescription: `Đề chuyển hóa trực tuyến · ${part1Mcq.length} TN · ${part2TrueFalse.length} Đ/S · ${part3ShortAnswer.length} TLN · ${part4Essay.length} Tự luận`,
      sources: ['Đề thi do Admin cung cấp'],
      isCustomAdmin: true,
      createdAt: new Date().toISOString(),
      part1Mcq,
      part2TrueFalse,
      part3ShortAnswer,
      part4Essay,
    },
    stats: {
      part1: part1Mcq.length,
      part2: part2TrueFalse.length,
      part3: part3ShortAnswer.length,
      part4: part4Essay.length,
    },
  };
}

/**
 * Pads a partial Admin-imported exam paper up to exact 12 + 4 + 6 + 4 slots
 * using the matching term's question bank when requested.
 */
export function padStructuredExamPaper(
  paper: StructuredExamPaper,
  fillTerm: ExamTerm = 'ck1'
): StructuredExamPaper {
  const bank = STRUCTURED_EXAM_BANKS[fillTerm];
  let part1 = [...paper.part1Mcq];
  if (part1.length < 12) {
    const fillMcq = generateExamPaper({ term: fillTerm, questionCount: 12 });
    for (const q of fillMcq) {
      if (part1.length >= 12) break;
      if (!part1.some((existing) => existing.question === q.question)) {
        part1.push(q);
      }
    }
  } else if (part1.length > 12) {
    part1 = part1.slice(0, 12);
  }

  let part2 = [...paper.part2TrueFalse];
  if (part2.length < 4) {
    for (const q of bank.part2TrueFalse) {
      if (part2.length >= 4) break;
      if (!part2.some((existing) => existing.prompt === q.prompt)) {
        part2.push(q);
      }
    }
  } else if (part2.length > 4) {
    part2 = part2.slice(0, 4);
  }

  let part3 = [...paper.part3ShortAnswer];
  if (part3.length < 6) {
    for (const q of bank.part3ShortAnswer) {
      if (part3.length >= 6) break;
      if (!part3.some((existing) => existing.prompt === q.prompt)) {
        part3.push(q);
      }
    }
  } else if (part3.length > 6) {
    part3 = part3.slice(0, 6);
  }

  let part4 = [...paper.part4Essay];
  if (part4.length < 4) {
    for (const q of bank.part4Essay) {
      if (part4.length >= 4) break;
      if (!part4.some((existing) => existing.prompt === q.prompt)) {
        part4.push(q);
      }
    }
  } else if (part4.length > 4) {
    part4 = part4.slice(0, 4);
  }

  return {
    ...paper,
    scopeDescription: `Cấu trúc chuẩn 4 phần (${part1.length} TN · ${part2.length} Đ/S · ${part3.length} TLN · ${part4.length} Tự luận)`,
    part1Mcq: part1,
    part2TrueFalse: part2,
    part3ShortAnswer: part3,
    part4Essay: part4,
  };
}
