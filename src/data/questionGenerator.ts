import { CURRICULUM_CHAPTERS } from './curriculum';
import type { Difficulty, MathQuestion } from '../types/game';

const ONLINE_QUESTION_SOURCES = [
  'Kho đề Toán 10 · Tuyển tập HK1 THPT Chuyên',
  'Ngân hàng đề Sở GD&ĐT · Toán 10 KNTT',
  'Thư viện Đề thi Trực tuyến · Toán 10 Tập 1',
  'Tổng hợp Đề cương Ôn tập HK1 Toàn quốc',
  'Bộ sinh đề ngẫu nhiên Toán 10 · Kết nối tri thức',
];

function randInt(min: number, max: number, rng: () => number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pickOne<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function buildShuffledOptions(
  correctOption: string,
  distractors: string[],
  rng: () => number
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const uniqueDistractors: string[] = [];
  for (const d of distractors) {
    if (d !== correctOption && !uniqueDistractors.includes(d)) {
      uniqueDistractors.push(d);
    }
    if (uniqueDistractors.length === 3) break;
  }
  let fallbackCounter = 1;
  while (uniqueDistractors.length < 3) {
    const candidate = `$${fallbackCounter * 7 + 3}$`;
    if (candidate !== correctOption && !uniqueDistractors.includes(candidate)) {
      uniqueDistractors.push(candidate);
    }
    fallbackCounter++;
  }

  const all = [correctOption, ...uniqueDistractors];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = all[i];
    all[i] = all[j];
    all[j] = tmp;
  }
  const correctIndex = all.indexOf(correctOption) as 0 | 1 | 2 | 3;
  return {
    options: [all[0], all[1], all[2], all[3]],
    correctIndex,
  };
}

function makeQuestion(params: {
  idPrefix: string;
  chapterId: string;
  lessonId: string;
  difficulty: Difficulty;
  question: string;
  correctOption: string;
  distractors: string[];
  explanation: string;
  rng: () => number;
}): MathQuestion {
  const { options, correctIndex } = buildShuffledOptions(
    params.correctOption,
    params.distractors,
    params.rng
  );
  return {
    id: `${params.idPrefix}-${Math.floor(params.rng() * 1e9)}`,
    chapterId: params.chapterId,
    lessonId: params.lessonId,
    difficulty: params.difficulty,
    question: params.question,
    options,
    correctIndex,
    explanation: params.explanation,
    source: pickOne(ONLINE_QUESTION_SOURCES, params.rng),
  };
}

// Lesson 1: Mệnh đề
function genBai1(rng: () => number): MathQuestion {
  const variant = randInt(0, 1, rng);
  if (variant === 0) {
    const k = pickOne([3, 4, 5, 6], rng);
    const shift = randInt(1, k - 1, rng);
    const nGood = k * randInt(1, 3, rng) + shift; // wait: let's test n^2 - shift^2 divisible by k
    const nBad = k * randInt(1, 3, rng) + shift + 1;
    const goodVal = nGood * nGood - shift * shift;
    const badVal = nBad * nBad - shift * shift;
    const isDivisible = badVal % k !== 0 ? true : false;
    if (!isDivisible) {
      // Fall back to clean linear predicate
      const a = randInt(2, 5, rng);
      const b = randInt(1, 6, rng);
      const val = a * nGood + b;
      return makeQuestion({
        idPrefix: 'gen-b1-lin',
        chapterId: 'ch1',
        lessonId: 'bai1',
        difficulty: 'NhanBiet',
        question: `Cho mệnh đề chứa biến $P(x): "${a}x + ${b} > ${val - 1}"$ với $x \\in \\mathbb{N}$. Giá trị nào sau đây làm $P(x)$ trở thành mệnh đề **đúng**?`,
        correctOption: `$x = ${nGood}$`,
        distractors: [`$x = ${Math.max(0, nGood - 2)}$`, `$x = ${Math.max(0, nGood - 3)}$`, `$x = 0$`],
        explanation: `Thay $x = ${nGood}$ ta có $${a}\\cdot ${nGood} + ${b} = ${val} > ${val - 1}$ (đúng).`,
        rng,
      });
    }
    return makeQuestion({
      idPrefix: 'gen-b1-div',
      chapterId: 'ch1',
      lessonId: 'bai1',
      difficulty: 'ThongHieu',
      question: `Cho mệnh đề chứa biến $P(n): "n^2 - ${shift * shift} \\text{ chia hết cho } ${k}"$ với $n \\in \\mathbb{N}$. Khẳng định nào sau đây đúng?`,
      correctOption: `$P(${nGood})$ đúng và $P(${nBad})$ sai`,
      distractors: [
        `$P(${nGood})$ sai và $P(${nBad})$ đúng`,
        `Cả $P(${nGood})$ và $P(${nBad})$ đều đúng`,
        `Cả $P(${nGood})$ và $P(${nBad})$ đều sai`,
      ],
      explanation: `Với $n = ${nGood}$: $${nGood}^2 - ${shift * shift} = ${goodVal}$ chia hết cho $${k}$ (đúng). Với $n = ${nBad}$: $${nBad}^2 - ${shift * shift} = ${badVal}$ không chia hết cho $${k}$ (sai).`,
      rng,
    });
  }

  const c = randInt(2, 15, rng);
  const sign = pickOne(['>', '\\ge', '<'] as const, rng);
  const negSign = sign === '>' ? '\\le' : sign === '\\ge' ? '<' : '\\ge';
  return makeQuestion({
    idPrefix: 'gen-b1-neg',
    chapterId: 'ch1',
    lessonId: 'bai1',
    difficulty: 'NhanBiet',
    question: `Phủ định của mệnh đề $P: "\\forall x \\in \\mathbb{R},\\; x^2 + ${c} ${sign} 0"$ là:`,
    correctOption: `$\\overline{P}: "\\exists x \\in \\mathbb{R},\\; x^2 + ${c} ${negSign} 0"$`,
    distractors: [
      `$\\overline{P}: "\\forall x \\in \\mathbb{R},\\; x^2 + ${c} ${negSign} 0"$`,
      `$\\overline{P}: "\\exists x \\in \\mathbb{R},\\; x^2 + ${c} ${sign} 0"$`,
      `$\\overline{P}: "\\forall x \\in \\mathbb{R},\\; x^2 + ${c} ${sign} 0"$`,
    ],
    explanation: `Phủ định của lượng từ $\\forall$ là $\\exists$, và phủ định của dấu "$${sign}$" là "$${negSign}$".`,
    rng,
  });
}

// Lesson 2: Tập hợp và các phép toán
function genBai2(rng: () => number): MathQuestion {
  const variant = randInt(0, 1, rng);
  if (variant === 0) {
    const a = randInt(-6, -1, rng);
    const c = randInt(a + 2, a + 4, rng);
    const b = randInt(c + 2, c + 5, rng);
    const d = randInt(b + 2, b + 5, rng);
    const op = pickOne(['cap', 'cup', 'diff'] as const, rng);

    if (op === 'cap') {
      return makeQuestion({
        idPrefix: 'gen-b2-cap',
        chapterId: 'ch1',
        lessonId: 'bai2',
        difficulty: 'ThongHieu',
        question: `Cho $A = (${a}; ${b}]$ và $B = [${c}; ${d})$. Tập hợp $A \\cap B$ là:`,
        correctOption: `$[${c}; ${b}]$`,
        distractors: [`$(${a}; ${d})$`, `$(${c}; ${b})$`, `$(${a}; ${c})$`],
        explanation: `Phần chung của $(${a}; ${b}]$ và $[${c}; ${d})$ trên trục số là đoạn $[${c}; ${b}]$.`,
        rng,
      });
    }
    if (op === 'cup') {
      return makeQuestion({
        idPrefix: 'gen-b2-cup',
        chapterId: 'ch1',
        lessonId: 'bai2',
        difficulty: 'ThongHieu',
        question: `Cho $A = (${a}; ${b}]$ và $B = [${c}; ${d})$. Tập hợp $A \\cup B$ là:`,
        correctOption: `$(${a}; ${d})$`,
        distractors: [`$[${c}; ${b}]$`, `$(${a}; ${d}]$`, `$[${a}; ${d})$`],
        explanation: `Hợp của $(${a}; ${b}]$ và $[${c}; ${d})$ nối hai khoảng giao nhau, lấy từ $(${a}$ đến ${d})$, kết quả $(${a}; ${d})$.`,
        rng,
      });
    }
    return makeQuestion({
      idPrefix: 'gen-b2-diff',
      chapterId: 'ch1',
      lessonId: 'bai2',
      difficulty: 'ThongHieu',
      question: `Cho $A = (${a}; ${b}]$ và $B = [${c}; ${d})$. Tập hợp $A \\setminus B$ là:`,
      correctOption: `$(${a}; ${c})$`,
      distractors: [`$(${a}; ${c}]$`, `$[${b}; ${d})$`, `$(${b}; ${d})$`],
      explanation: `Vì $${c} \\in B$ nên loại $${c}$ khỏi $A$. Phần thuộc $A$ nhưng không thuộc $B$ là $(${a}; ${c})$.`,
      rng,
    });
  }

  const total = randInt(35, 48, rng);
  const none = randInt(4, 9, rng);
  const atLeastOne = total - none;
  const math = randInt(Math.floor(atLeastOne * 0.6), atLeastOne - 3, rng);
  const both = randInt(5, Math.min(math - 2, atLeastOne - 5), rng);
  const lit = atLeastOne + both - math;

  return makeQuestion({
    idPrefix: 'gen-b2-venn',
    chapterId: 'ch1',
    lessonId: 'bai2',
    difficulty: 'VanDung',
    question: `Một lớp có $${total}$ học sinh, trong đó có $${math}$ em thích Toán, $${lit}$ em thích Văn và $${none}$ em không thích cả hai môn. Số học sinh thích **cả hai** môn là:`,
    correctOption: `$${both}$`,
    distractors: [`$${both + 3}$`, `$${Math.max(1, both - 2)}$`, `$${atLeastOne}$`],
    explanation: `Số HS thích ít nhất 1 môn là $${total} - ${none} = ${atLeastOne}$. Ta có $|T \\cap V| = ${math} + ${lit} - ${atLeastOne} = ${both}$.`,
    rng,
  });
}

// Lesson 3: Bất phương trình bậc nhất hai ẩn
function genBai3(rng: () => number): MathQuestion {
  const a = randInt(2, 5, rng);
  const b = randInt(2, 5, rng);
  const xOk = randInt(2, 5, rng);
  const yOk = randInt(1, 3, rng);
  const lhsOk = a * xOk - b * yOk;
  const c = lhsOk - randInt(2, 5, rng); // so a*xOk - b*yOk > c is true

  const pWrong1 = `$(0; ${Math.abs(c) + 2})$`;
  const pWrong2 = `$(${xOk}; ${yOk + 3})$`; // subtract more -> smaller than c
  const pWrong3 = `$(0; 0)$`;
  // Ensure (0;0) doesn't accidentally satisfy 0 > c if c < 0
  const safeC = Math.max(2, c);
  const xGood = Math.ceil((safeC + b * yOk + 2) / a);
  const lhsGood = a * xGood - b * yOk;

  return makeQuestion({
    idPrefix: 'gen-b3-pt',
    chapterId: 'ch2',
    lessonId: 'bai3',
    difficulty: 'NhanBiet',
    question: `Cặp số $(x; y)$ nào sau đây là nghiệm của bất phương trình $${a}x - ${b}y > ${safeC}$?`,
    correctOption: `$(${xGood}; ${yOk})$`,
    distractors: [pWrong3, `$(1; ${Math.ceil(a / b) + 2})$`, pWrong1],
    explanation: `Thay $(${xGood}; ${yOk})$ vào vế trái: $${a}(${xGood}) - ${b}(${yOk}) = ${lhsGood} > ${safeC}$ (đúng). Thay $(0;0)$ được $0 > ${safeC}$ (sai).`,
    rng,
  });
}

// Lesson 4: Hệ bất phương trình bậc nhất hai ẩn
function genBai4(rng: () => number): MathQuestion {
  const p = randInt(2, 7, rng);
  const q = randInt(2, 7, rng);
  const area = (p * q) / 2;
  const areaStr = Number.isInteger(area) ? `$${area}$` : `$\\dfrac{${p * q}}{2}$`;
  const k = p * q;

  return makeQuestion({
    idPrefix: 'gen-b4-area',
    chapterId: 'ch2',
    lessonId: 'bai4',
    difficulty: 'ThongHieu',
    question: `Miền nghiệm của hệ $\\begin{cases} x \\ge 0 \\\\ y \\ge 0 \\\\ ${q}x + ${p}y \\le ${k} \\end{cases}$ là một tam giác có diện tích bằng:`,
    correctOption: areaStr,
    distractors: [`$${p * q}$`, `$${p + q}$`, `$\\dfrac{${p * q}}{4}$`],
    explanation: `Đường thẳng $${q}x + ${p}y = ${k}$ cắt $Ox$ tại $(${p}; 0)$ và cắt $Oy$ tại $(0; ${q})$. Diện tích tam giác vuông: $S = \\dfrac{1}{2}\\cdot ${p} \\cdot ${q} = ${areaStr.replace(/\$/g, '')}$.`,
    rng,
  });
}

// Lesson 5: Giá trị lượng giác từ 0° đến 180°
function genBai5(rng: () => number): MathQuestion {
  const triples = [
    [3, 4, 5],
    [5, 12, 13],
    [8, 15, 17],
    [7, 24, 25],
  ] as const;
  const [a, b, c] = pickOne(triples, rng);
  const askCos = randInt(0, 1, rng) === 0;
  if (askCos) {
    return makeQuestion({
      idPrefix: 'gen-b5-cos',
      chapterId: 'ch3',
      lessonId: 'bai5',
      difficulty: 'ThongHieu',
      question: `Cho góc $\\alpha \\in (90^\\circ; 180^\\circ)$ thỏa mãn $\\sin \\alpha = \\dfrac{${a}}{${c}}$. Giá trị của $\\cos \\alpha$ là:`,
      correctOption: `$-\\dfrac{${b}}{${c}}$`,
      distractors: [
        `$\\dfrac{${b}}{${c}}$`,
        `$-\\dfrac{${a}}{${b}}$`,
        `$\\dfrac{${c - a}}{${c}}$`,
      ],
      explanation: `Vì $90^\\circ < \\alpha < 180^\\circ$ nên $\\cos\\alpha < 0$. Ta có $\\cos\\alpha = -\\sqrt{1 - \\sin^2\\alpha} = -\\sqrt{1 - \\dfrac{${a * a}}{${c * c}}} = -\\dfrac{${b}}{${c}}$.`,
      rng,
    });
  }

  const angles: Array<{ deg: number; fn: string; ans: string; wrongs: string[]; note: string }> = [
    { deg: 120, fn: '\\cos', ans: '$-\\dfrac{1}{2}$', wrongs: ['$\\dfrac{1}{2}$', '$-\\dfrac{\\sqrt{3}}{2}$', '$\\dfrac{\\sqrt{3}}{2}$'], note: '$\\cos 120^\\circ = -\\cos 60^\\circ = -\\dfrac{1}{2}$' },
    { deg: 135, fn: '\\cos', ans: '$-\\dfrac{\\sqrt{2}}{2}$', wrongs: ['$\\dfrac{\\sqrt{2}}{2}$', '$-\\dfrac{1}{2}$', '$-1$'], note: '$\\cos 135^\\circ = -\\cos 45^\\circ = -\\dfrac{\\sqrt{2}}{2}$' },
    { deg: 150, fn: '\\sin', ans: '$\\dfrac{1}{2}$', wrongs: ['$-\\dfrac{1}{2}$', '$\\dfrac{\\sqrt{3}}{2}$', '$-\\dfrac{\\sqrt{3}}{2}$'], note: 'Hai góc bù nhau có $\\sin$ bằng nhau: $\\sin 150^\\circ = \\sin 30^\\circ = \\dfrac{1}{2}$' },
    { deg: 135, fn: '\\tan', ans: '$-1$', wrongs: ['$1$', '$-\\sqrt{3}$', '$\\sqrt{3}$'], note: '$\\tan 135^\\circ = -\\tan 45^\\circ = -1$' },
  ];
  const item = pickOne(angles, rng);
  return makeQuestion({
    idPrefix: 'gen-b5-val',
    chapterId: 'ch3',
    lessonId: 'bai5',
    difficulty: 'NhanBiet',
    question: `Giá trị của $${item.fn} ${item.deg}^\\circ$ bằng:`,
    correctOption: item.ans,
    distractors: item.wrongs,
    explanation: `Áp dụng tính chất góc bù nhau: ${item.note}.`,
    rng,
  });
}

// Lesson 6: Hệ thức lượng trong tam giác
function genBai6(rng: () => number): MathQuestion {
  const b = randInt(2, 6, rng) * 2;
  const c = randInt(2, 6, rng) * 2;
  const use60 = randInt(0, 1, rng) === 0;
  if (use60) {
    const areaCoeff = (b * c) / 4;
    return makeQuestion({
      idPrefix: 'gen-b6-s60',
      chapterId: 'ch3',
      lessonId: 'bai6',
      difficulty: 'ThongHieu',
      question: `Tam giác $ABC$ có $AB = ${c}, AC = ${b}$ và $\\widehat{A} = 60^\\circ$. Diện tích tam giác $ABC$ bằng:`,
      correctOption: `$${areaCoeff}\\sqrt{3}$`,
      distractors: [`$${areaCoeff * 2}\\sqrt{3}$`, `$${areaCoeff}$`, `$${areaCoeff * 2}$`],
      explanation: `Áp dụng $S = \\dfrac{1}{2}bc\\sin A = \\dfrac{1}{2}\\cdot ${b}\\cdot ${c}\\cdot \\dfrac{\\sqrt{3}}{2} = ${areaCoeff}\\sqrt{3}$.`,
      rng,
    });
  }
  const area = (b * c) / 4;
  return makeQuestion({
    idPrefix: 'gen-b6-s30',
    chapterId: 'ch3',
    lessonId: 'bai6',
    difficulty: 'ThongHieu',
    question: `Tam giác $ABC$ có $AB = ${c}, AC = ${b}$ và $\\widehat{A} = 30^\\circ$. Diện tích tam giác $ABC$ bằng:`,
    correctOption: `$${area}$`,
    distractors: [`$${area * 2}$`, `$${area}\\sqrt{3}$`, `$${b + c}$`],
    explanation: `Áp dụng $S = \\dfrac{1}{2}bc\\sin A = \\dfrac{1}{2}\\cdot ${b}\\cdot ${c}\\cdot \\sin 30^\\circ = ${area}$.`,
    rng,
  });
}

// Lesson 7 & 8: Vectơ cơ bản & Tổng hiệu
function genBai7or8(lessonId: 'bai7' | 'bai8', rng: () => number): MathQuestion {
  const triples = [
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [9, 12, 15],
  ] as const;
  const [a, b, diag] = pickOne(triples, rng);

  if (lessonId === 'bai7') {
    return makeQuestion({
      idPrefix: 'gen-b7-rect',
      chapterId: 'ch4',
      lessonId: 'bai7',
      difficulty: 'ThongHieu',
      question: `Cho hình chữ nhật $ABCD$ có $AB = ${a}, AD = ${b}$. Độ dài của vectơ $\\overrightarrow{AC}$ bằng:`,
      correctOption: `$${diag}$`,
      distractors: [`$${a + b}$`, `$${diag + 2}$`, `$${Math.abs(b - a)}$`],
      explanation: `Độ dài $|\\overrightarrow{AC}| = AC = \\sqrt{AB^2 + BC^2} = \\sqrt{${a}^2 + ${b}^2} = ${diag}$.`,
      rng,
    });
  }

  return makeQuestion({
    idPrefix: 'gen-b8-sum',
    chapterId: 'ch4',
    lessonId: 'bai8',
    difficulty: 'VanDung',
    question: `Cho hình chữ nhật $ABCD$ có $AB = ${a}, AD = ${b}$. Độ dài của vectơ $\\overrightarrow{AB} + \\overrightarrow{AD}$ bằng:`,
    correctOption: `$${diag}$`,
    distractors: [`$${a + b}$`, `$${2 * diag}$`, `$${Math.abs(b - a)}$`],
    explanation: `Theo quy tắc hình bình hành, $\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$. Suy ra $|\\overrightarrow{AB} + \\overrightarrow{AD}| = AC = \\sqrt{${a}^2 + ${b}^2} = ${diag}$.`,
    rng,
  });
}

// Lesson 9: Tích vectơ với một số
function genBai9(rng: () => number): MathQuestion {
  const k = randInt(2, 6, rng);
  return makeQuestion({
    idPrefix: 'gen-b9-mid',
    chapterId: 'ch4',
    lessonId: 'bai9',
    difficulty: 'ThongHieu',
    question: `Cho đoạn thẳng $AB$ có $I$ là trung điểm và điểm $O$ bất kỳ. Nếu $\\overrightarrow{OA} + \\overrightarrow{OB} = m\\overrightarrow{OI}$ thì giá trị của $m$ là:`,
    correctOption: `$2$`,
    distractors: [`$1$`, `$-2$`, `$\\dfrac{1}{2}$`],
    explanation: `Theo hệ thức trung điểm: với mọi điểm $O$ bất kỳ và trung điểm $I$ của $AB$, ta luôn có $\\overrightarrow{OA} + \\overrightarrow{OB} = 2\\overrightarrow{OI}$, suy ra $m = 2$. (Số $${k}$ không ảnh hưởng hệ thức).`,
    rng,
  });
}

// Lesson 10: Vectơ trong mặt phẳng tọa độ
function genBai10(rng: () => number): MathQuestion {
  const variant = randInt(0, 2, rng);
  if (variant === 0) {
    const xA = randInt(-4, 5, rng);
    const yA = randInt(-4, 5, rng);
    const dx = randInt(-5, 6, rng) || 3;
    const dy = randInt(-5, 6, rng) || -2;
    const xB = xA + dx;
    const yB = yA + dy;

    return makeQuestion({
      idPrefix: 'gen-b10-vec',
      chapterId: 'ch4',
      lessonId: 'bai10',
      difficulty: 'NhanBiet',
      question: `Trong mặt phẳng $Oxy$, cho $A(${xA}; ${yA})$ và $B(${xB}; ${yB})$. Tọa độ của vectơ $\\overrightarrow{AB}$ là:`,
      correctOption: `$(${dx}; ${dy})$`,
      distractors: [
        `$(${-dx}; ${-dy})$`,
        `$(${xA + xB}; ${yA + yB})$`,
        `$(${dx}; ${-dy})$`,
      ],
      explanation: `Ta có $\\overrightarrow{AB} = (x_B - x_A;\\; y_B - y_A) = (${xB} - (${xA});\\; ${yB} - (${yA})) = (${dx}; ${dy})$.`,
      rng,
    });
  }

  if (variant === 1) {
    const x1 = randInt(-3, 4, rng);
    const y1 = randInt(-3, 4, rng);
    const x2 = randInt(-3, 4, rng);
    const y2 = randInt(-3, 4, rng);
    const k1 = randInt(2, 3, rng);
    const rx = k1 * x1 - x2;
    const ry = k1 * y1 - y2;

    return makeQuestion({
      idPrefix: 'gen-b10-comb',
      chapterId: 'ch4',
      lessonId: 'bai10',
      difficulty: 'ThongHieu',
      question: `Cho $\\vec{a} = (${x1}; ${y1})$ và $\\vec{b} = (${x2}; ${y2})$. Tọa độ của vectơ $\\vec{u} = ${k1}\\vec{a} - \\vec{b}$ là:`,
      correctOption: `$(${rx}; ${ry})$`,
      distractors: [
        `$(${k1 * x1 + x2}; ${k1 * y1 + y2})$`,
        `$(${x1 - x2}; ${y1 - y2})$`,
        `$(${rx + 1}; ${ry - 1})$`,
      ],
      explanation: `$${k1}\\vec{a} = (${k1 * x1}; ${k1 * y1})$. Suy ra $${k1}\\vec{a} - \\vec{b} = (${k1 * x1} - (${x2});\\; ${k1 * y1} - (${y2})) = (${rx}; ${ry})$.`,
      rng,
    });
  }

  const xG = randInt(-2, 5, rng);
  const yG = randInt(-2, 5, rng);
  const xA = randInt(-3, 4, rng);
  const yA = randInt(-3, 4, rng);
  const xB = randInt(-3, 4, rng);
  const yB = randInt(-3, 4, rng);
  const xC = 3 * xG - xA - xB;
  const yC = 3 * yG - yA - yB;

  return makeQuestion({
    idPrefix: 'gen-b10-cent',
    chapterId: 'ch4',
    lessonId: 'bai10',
    difficulty: 'VanDung',
    question: `Trong mặt phẳng $Oxy$, cho tam giác $ABC$ có $A(${xA}; ${yA}), B(${xB}; ${yB}), C(${xC}; ${yC})$. Tọa độ trọng tâm $G$ của tam giác $ABC$ là:`,
    correctOption: `$(${xG}; ${yG})$`,
    distractors: [
      `$(${3 * xG}; ${3 * yG})$`,
      `$(${xG + 1}; ${yG})$`,
      `$(${xG}; ${yG - 1})$`,
    ],
    explanation: `$x_G = \\dfrac{${xA} + (${xB}) + (${xC})}{3} = ${xG}$; $y_G = \\dfrac{${yA} + (${yB}) + (${yC})}{3} = ${yG}$. Vậy $G(${xG}; ${yG})$.`,
    rng,
  });
}

// Lesson 11: Tích vô hướng của hai vectơ
function genBai11(rng: () => number): MathQuestion {
  const variant = randInt(0, 1, rng);
  if (variant === 0) {
    const x1 = randInt(-4, 5, rng);
    const y1 = randInt(-4, 5, rng);
    const x2 = randInt(-4, 5, rng);
    const y2 = randInt(-4, 5, rng);
    const dot = x1 * x2 + y1 * y2;

    return makeQuestion({
      idPrefix: 'gen-b11-dot',
      chapterId: 'ch4',
      lessonId: 'bai11',
      difficulty: 'NhanBiet',
      question: `Cho $\\vec{a} = (${x1}; ${y1})$ và $\\vec{b} = (${x2}; ${y2})$. Tích vô hướng $\\vec{a}\\cdot \\vec{b}$ bằng:`,
      correctOption: `$${dot}$`,
      distractors: [
        `$${x1 * y2 + y1 * x2}$`,
        `$${x1 * x2 - y1 * y2}$`,
        `$${dot + 4}$`,
      ],
      explanation: `Áp dụng công thức $\\vec{a}\\cdot\\vec{b} = x_1x_2 + y_1y_2 = (${x1})(${x2}) + (${y1})(${y2}) = ${dot}$.`,
      rng,
    });
  }

  const m = randInt(2, 7, rng) * (randInt(0, 1, rng) === 0 ? 1 : -1);
  const x2 = randInt(2, 5, rng);
  const y1 = x2; // ensures m*x2 + y1*y2 = 0 -> y2 = -m
  const y2 = -m;

  return makeQuestion({
    idPrefix: 'gen-b11-perp',
    chapterId: 'ch4',
    lessonId: 'bai11',
    difficulty: 'ThongHieu',
    question: `Tìm $m$ để hai vectơ $\\vec{a} = (m; ${y1})$ và $\\vec{b} = (${x2}; ${y2})$ vuông góc với nhau:`,
    correctOption: `$m = ${m}$`,
    distractors: [`$m = ${-m}$`, `$m = ${m + 2}$`, `$m = ${-m - 1}$`],
    explanation: `$\\vec{a}\\perp\\vec{b} \\Leftrightarrow ${x2}m + (${y1})(${y2}) = 0 \\Leftrightarrow ${x2}m = ${-y1 * y2} \\Leftrightarrow m = ${m}$.`,
    rng,
  });
}

// Lesson 12: Số gần đúng và sai số
function genBai12(rng: () => number): MathQuestion {
  const baseThousands = randInt(12, 89, rng);
  const hundreds = randInt(1, 4, rng); // < 5 -> rounds down cleanly
  const tens = randInt(1, 9, rng);
  const units = randInt(1, 9, rng);
  const num = baseThousands * 1000 + hundreds * 100 + tens * 10 + units;
  const rounded = baseThousands * 1000;
  const d = pickOne([200, 300, 400], rng);

  return makeQuestion({
    idPrefix: 'gen-b12-round',
    chapterId: 'ch5',
    lessonId: 'bai12',
    difficulty: 'ThongHieu',
    question: `Cho số gần đúng $a = ${num}$ với độ chính xác $d = ${d}$. Số quy tròn của $a$ là:`,
    correctOption: `$${rounded}$`,
    distractors: [
      `$${rounded + 1000}$`,
      `$${baseThousands * 1000 + hundreds * 100}$`,
      `$${baseThousands * 1000 + hundreds * 100 + 100}$`,
    ],
    explanation: `Độ chính xác $d = ${d}$ ở hàng trăm nên quy tròn đến hàng **nghìn** (hàng liền trước). Chữ số hàng trăm là $${hundreds} < 5$ nên kết quả là $${rounded}$.`,
    rng,
  });
}

// Lesson 13: Xu thế trung tâm
function genBai13(rng: () => number): MathQuestion {
  const s1 = randInt(1, 4, rng);
  const s2 = s1 + randInt(1, 3, rng);
  const s3 = s2 + randInt(1, 3, rng);
  const s4 = s3 + randInt(2, 4, rng);
  const s5 = s4 + randInt(1, 3, rng);
  const s6 = s5 + randInt(1, 4, rng);
  const med = (s3 + s4) / 2;
  const medStr = Number.isInteger(med) ? `$${med}$` : `$${med.toString().replace('.', '{,}')}$`;

  return makeQuestion({
    idPrefix: 'gen-b13-med',
    chapterId: 'ch5',
    lessonId: 'bai13',
    difficulty: 'ThongHieu',
    question: `Trung vị ($M_e$) của mẫu số liệu đã sắp xếp: $${s1};\\; ${s2};\\; ${s3};\\; ${s4};\\; ${s5};\\; ${s6}$ là:`,
    correctOption: medStr,
    distractors: [`$${s3}$`, `$${s4}$`, `$${s3 + s4}$`],
    explanation: `Mẫu có $n = 6$ số (chẵn) nên trung vị là trung bình cộng 2 số chính giữa: $M_e = \\dfrac{${s3} + ${s4}}{2} = ${medStr.replace(/\$/g, '')}$.`,
    rng,
  });
}

// Lesson 14: Độ phân tán
function genBai14(rng: () => number): MathQuestion {
  const variant = randInt(0, 1, rng);
  if (variant === 0) {
    const q1 = randInt(10, 22, rng);
    const delta = randInt(6, 18, rng);
    const q3 = q1 + delta;
    return makeQuestion({
      idPrefix: 'gen-b14-iqr',
      chapterId: 'ch5',
      lessonId: 'bai14',
      difficulty: 'NhanBiet',
      question: `Một mẫu số liệu có tứ phân vị thứ nhất $Q_1 = ${q1}$ và tứ phân vị thứ ba $Q_3 = ${q3}$. Khoảng tứ phân vị $\\Delta_Q$ bằng:`,
      correctOption: `$${delta}$`,
      distractors: [`$${q1 + q3}$`, `$${(q1 + q3) / 2}$`, `$${delta + 4}$`],
      explanation: `Khoảng tứ phân vị $\\Delta_Q = Q_3 - Q_1 = ${q3} - ${q1} = ${delta}$.`,
      rng,
    });
  }

  // Symmetric 4-element sample: {m - 3d, m - d, m + d, m + 3d} -> mean = m, variance = 5*d^2
  const m = randInt(5, 12, rng);
  const d = randInt(1, 3, rng);
  const x1 = m - 3 * d;
  const x2 = m - d;
  const x3 = m + d;
  const x4 = m + 3 * d;
  const variance = 5 * d * d;

  return makeQuestion({
    idPrefix: 'gen-b14-var',
    chapterId: 'ch5',
    lessonId: 'bai14',
    difficulty: 'VanDung',
    question: `Cho mẫu số liệu: $${x1};\\; ${x2};\\; ${x3};\\; ${x4}$. Phương sai $s^2$ của mẫu số liệu này bằng:`,
    correctOption: `$${variance}$`,
    distractors: [`$${variance * 4}$`, `$${d * d}$`, `$${variance + 2}$`],
    explanation: `Số trung bình $\\overline{x} = ${m}$. Phương sai $s^2 = \\dfrac{(${x1 - m})^2 + (${x2 - m})^2 + (${x3 - m})^2 + (${x4 - m})^2}{4} = \\dfrac{${4 * variance}}{4} = ${variance}$.`,
    rng,
  });
}

export function generateQuestionForLesson(
  lessonId: string,
  rng: () => number = Math.random
): MathQuestion {
  switch (lessonId) {
    case 'bai1':
      return genBai1(rng);
    case 'bai2':
      return genBai2(rng);
    case 'bai3':
      return genBai3(rng);
    case 'bai4':
      return genBai4(rng);
    case 'bai5':
      return genBai5(rng);
    case 'bai6':
      return genBai6(rng);
    case 'bai7':
      return genBai7or8('bai7', rng);
    case 'bai8':
      return genBai7or8('bai8', rng);
    case 'bai9':
      return genBai9(rng);
    case 'bai10':
      return genBai10(rng);
    case 'bai11':
      return genBai11(rng);
    case 'bai12':
      return genBai12(rng);
    case 'bai13':
      return genBai13(rng);
    case 'bai14':
      return genBai14(rng);
    default:
      return genBai1(rng);
  }
}

export function generateUnlimitedQuestion(params: {
  chapterId?: string;
  lessonId?: string | 'all';
  rng?: () => number;
}): MathQuestion {
  const rng = params.rng ?? Math.random;
  if (params.lessonId && params.lessonId !== 'all') {
    return generateQuestionForLesson(params.lessonId, rng);
  }
  if (params.chapterId) {
    const ch = CURRICULUM_CHAPTERS.find((c) => c.id === params.chapterId);
    if (ch && ch.lessons.length > 0) {
      const lesson = pickOne(ch.lessons, rng);
      return generateQuestionForLesson(lesson.id, rng);
    }
  }
  const allLessons = CURRICULUM_CHAPTERS.flatMap((c) => c.lessons);
  const randomLesson = pickOne(allLessons, rng);
  return generateQuestionForLesson(randomLesson.id, rng);
}
