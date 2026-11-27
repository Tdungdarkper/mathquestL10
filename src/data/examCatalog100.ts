import type {
  EssayQuestion,
  ExamCatalogEntry,
  ExamTerm,
  ShortAnswerQuestion,
  TrueFalseQuestion,
} from '../types/game';

const SCHOOL_SOURCES: readonly string[] = [
  'Sở GD&ĐT TP.HCM',
  'Sở GD&ĐT Hà Nội',
  'Sở GD&ĐT Đà Nẵng',
  'Sở GD&ĐT Hải Phòng',
  'Sở GD&ĐT Nghệ An',
  'Sở GD&ĐT Cần Thơ',
  'Sở GD&ĐT Nam Định',
  'Sở GD&ĐT Thanh Hóa',
  'THPT Chuyên KHTN',
  'THPT Chuyên Lê Hồng Phong',
  'THPT Chuyên Lê Quý Đôn',
  'THPT Chuyên Quốc Học Huế',
  'THPT Chuyên Phan Bội Châu',
  'THPT Chuyên Hạ Long',
  'THPT Chuyên Lam Sơn',
  'THPT Gia Định (TP.HCM)',
  'THPT Nguyễn Thị Minh Khai',
  'THPT Việt Đức (Hà Nội)',
  'THPT Kim Liên (Hà Nội)',
  'THPT Phan Đình Phùng',
  'THPT Trần Phú (Đà Nẵng)',
  'THPT Lương Thế Vinh',
  'Kho đề ToanMath Trực tuyến',
  'Ngân hàng đề Tuyensinh247',
  'Ngân hàng đề VietJack Toán 10',
];

const TERM_LABELS: Record<ExamTerm, string> = {
  gk1: 'Giữa Học Kì 1',
  ck1: 'Cuối Học Kì 1',
  gk2: 'Giữa Học Kì 2',
  ck2: 'Cuối Học Kì 2',
};

const YEARS = ['2024–2025', '2025–2026'] as const;

export const CATALOG_100_EXAMS: ExamCatalogEntry[] = (() => {
  const entries: ExamCatalogEntry[] = [];
  const terms: ExamTerm[] = ['gk1', 'ck1', 'gk2', 'ck2'];
  let globalNumber = 1;

  for (const term of terms) {
    for (let i = 0; i < 25; i++) {
      const school = SCHOOL_SOURCES[(i + terms.indexOf(term) * 6) % SCHOOL_SOURCES.length];
      const year = YEARS[i % YEARS.length];
      const codeStr = String(globalNumber).padStart(3, '0');
      entries.push({
        id: `${term}-${String(i + 1).padStart(2, '0')}`,
        number: globalNumber,
        term,
        title: `Đề số ${codeStr} · ${TERM_LABELS[term]} — ${school}`,
        sourceLabel: school,
        year,
        seed: 202500 + globalNumber * 97,
      });
      globalNumber++;
    }
  }
  return entries;
})();

export function getExamCatalogEntryById(id: string | null | undefined): ExamCatalogEntry | null {
  if (!id) return null;
  return CATALOG_100_EXAMS.find((e) => e.id === id) ?? null;
}

export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(min: number, max: number, rng: () => number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function fmtSigned(n: number): string {
  return n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`;
}

export function generateProceduralTrueFalse(
  term: ExamTerm,
  variantIndex: number,
  rng: () => number
): TrueFalseQuestion {
  const id = `proc-tf-${term}-${variantIndex}-${randInt(100, 999, rng)}`;

  if (term === 'gk1' || (term === 'ck1' && variantIndex % 2 === 0)) {
    if (variantIndex % 2 === 0) {
      const a = randInt(-5, -1, rng);
      const c = randInt(0, 2, rng);
      const b = c + randInt(2, 4, rng);
      const diffCount = c - a;
      return {
        id,
        prompt: `Cho hai tập hợp $A = \\{x \\in \\mathbb{R} \\mid ${a} \\le x < ${b}\\}$ và $B = \\{x \\in \\mathbb{R} \\mid x \\ge ${c}\\}$. Xét tính đúng sai của các khẳng định sau:`,
        statements: [
          {
            label: 'a',
            text: `$A = [${a}; ${b})$.`,
            isTrue: true,
            explanation: `Bất đẳng thức $${a} \\le x < ${b}$ biểu diễn nửa khoảng $[${a}; ${b})$.`,
          },
          {
            label: 'b',
            text: `$A \\cap B = [${c}; ${b}]$.`,
            isTrue: false,
            explanation: `Vì $${b} \\notin A$ nên $A \\cap B = [${c}; ${b})$.`,
          },
          {
            label: 'c',
            text: `$A \\cup B = [${a}; +\\infty)$.`,
            isTrue: true,
            explanation: `Hợp của $[${a}; ${b})$ và $[${c}; +\\infty)$ là $[${a}; +\\infty)$.`,
          },
          {
            label: 'd',
            text: `Tập hợp $A \\setminus B$ có đúng $${diffCount}$ phần tử là số nguyên.`,
            isTrue: true,
            explanation: `$A \\setminus B = [${a}; ${c})$ chứa các số nguyên từ $${a}$ đến $${c - 1}$, gồm $${diffCount}$ số.`,
          },
        ],
        explanation: `Biểu diễn $A = [${a}; ${b})$ và $B = [${c}; +\\infty)$ trên trục số để xác định giao, hợp, hiệu.`,
        difficulty: 'ThongHieu',
      };
    }

    const triples: Array<[number, number, number]> = [
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
    ];
    const [sNum, cNum, den] = triples[randInt(0, triples.length - 1, rng)];
    return {
      id,
      prompt: `Cho góc $\\alpha$ thỏa mãn $\\sin\\alpha = \\dfrac{${sNum}}{${den}}$ và $90^\\circ < \\alpha < 180^\\circ$. Xét các khẳng định sau:`,
      statements: [
        {
          label: 'a',
          text: `$\\cos\\alpha > 0$.`,
          isTrue: false,
          explanation: `Với $90^\\circ < \\alpha < 180^\\circ$ thì $\\cos\\alpha < 0$.`,
        },
        {
          label: 'b',
          text: `$\\cos\\alpha = -\\dfrac{${cNum}}{${den}}$.`,
          isTrue: true,
          explanation: `$\\cos\\alpha = -\\sqrt{1 - \\sin^2\\alpha} = -\\dfrac{${cNum}}{${den}}$.`,
        },
        {
          label: 'c',
          text: `$\\tan\\alpha = -\\dfrac{${sNum}}{${cNum}}$.`,
          isTrue: true,
          explanation: `$\\tan\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha} = -\\dfrac{${sNum}}{${cNum}}$.`,
        },
        {
          label: 'd',
          text: `Giá trị biểu thức $P = ${den}\\cos\\alpha + ${cNum}\\tan\\alpha$ bằng $-${cNum + sNum}$.`,
          isTrue: true,
          explanation: `$P = ${den}\\left(-\\dfrac{${cNum}}{${den}}\\right) + ${cNum}\\left(-\\dfrac{${sNum}}{${cNum}}\\right) = -${cNum} - ${sNum} = -${cNum + sNum}$.`,
        },
      ],
      explanation: `Dùng hệ thức $\\sin^2\\alpha + \\cos^2\\alpha = 1$ và dấu giá trị lượng giác góc tù.`,
      difficulty: 'ThongHieu',
    };
  }

  if (term === 'ck1') {
    const x1 = randInt(-2, 2, rng);
    const y1 = randInt(-2, 2, rng);
    const dx = randInt(2, 4, rng);
    const dy = randInt(1, 3, rng);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    // Pick C so AB perp AC => AC = (-dy*2, dx*2)
    const x3 = x1 - dy * 2;
    const y3 = y1 + dx * 2;
    const cxSum = x1 + x2 + x3;
    const cySum = y1 + y2 + y3;

    return {
      id,
      prompt: `Trong mặt phẳng tọa độ $Oxy$, cho ba điểm $A(${x1}; ${y1}), B(${x2}; ${y2}), C(${x3}; ${y3})$. Xét các khẳng định sau:`,
      statements: [
        {
          label: 'a',
          text: `Tọa độ vectơ $\\overrightarrow{AB} = (${dx}; ${dy})$.`,
          isTrue: true,
          explanation: `$\\overrightarrow{AB} = (${x2} - (${x1}); ${y2} - (${y1})) = (${dx}; ${dy})$.`,
        },
        {
          label: 'b',
          text: `Tam giác $ABC$ vuông tại $A$.`,
          isTrue: true,
          explanation: `$\\overrightarrow{AC} = (${x3 - x1}; ${y3 - y1})$, tích vô hướng $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = ${dx}(${x3 - x1}) + ${dy}(${y3 - y1}) = 0$.`,
        },
        {
          label: 'c',
          text: `Ba điểm $A, B, C$ thẳng hàng.`,
          isTrue: false,
          explanation: `Vì $AB \\perp AC$ và $AB, AC > 0$ nên ba điểm tạo thành tam giác vuông, không thẳng hàng.`,
        },
        {
          label: 'd',
          text: `Trọng tâm $G$ của tam giác $ABC$ thỏa mãn $3x_G + 3y_G = ${cxSum + cySum}$.`,
          isTrue: true,
          explanation: `$3x_G = ${cxSum}, 3y_G = ${cySum} \\Rightarrow 3x_G + 3y_G = ${cxSum + cySum}$.`,
        },
      ],
      explanation: `Áp dụng biểu thức tọa độ vectơ, tích vô hướng và tọa độ trọng tâm tam giác.`,
      difficulty: 'ThongHieu',
    };
  }

  if (term === 'gk2') {
    const k = randInt(1, 4, rng);
    const d = randInt(1, 3, rng);
    const r1 = k - d;
    const r2 = k + d;
    const b = -(r1 + r2);
    const c = r1 * r2;
    const yI = -d * d;

    return {
      id,
      prompt: `Cho hàm số bậc hai $y = f(x) = x^2 ${fmtSigned(b)}x ${fmtSigned(c)}$ có đồ thị là parabol $(P)$.`,
      statements: [
        {
          label: 'a',
          text: `Đỉnh của parabol $(P)$ có tọa độ $I(${k}; ${yI})$.`,
          isTrue: true,
          explanation: `$x_I = -\\dfrac{${b}}{2} = ${k}$; $y_I = f(${k}) = ${yI}$.`,
        },
        {
          label: 'b',
          text: `Hàm số đồng biến trên khoảng $(-\\infty; ${k})$.`,
          isTrue: false,
          explanation: `Vì hệ số $a = 1 > 0$ nên hàm số nghịch biến trên $(-\\infty; ${k})$ và đồng biến trên $(${k}; +\\infty)$.`,
        },
        {
          label: 'c',
          text: `Đồ thị $(P)$ cắt trục hoành tại hai điểm có hoành độ là $${r1}$ và $${r2}$.`,
          isTrue: true,
          explanation: `$x^2 ${fmtSigned(b)}x ${fmtSigned(c)} = 0 \\Leftrightarrow x = ${r1}$ hoặc $x = ${r2}$.`,
        },
        {
          label: 'd',
          text: `$f(x) \\le 0$ với mọi $x \\in [${r1}; ${r2}]$.`,
          isTrue: true,
          explanation: `Trong đoạn hai nghiệm $[${r1}; ${r2}]$, tam thức $f(x)$ cùng dấu âm (trái dấu $a = 1 > 0$) hoặc bằng $0$ tại hai đầu mút.`,
        },
      ],
      explanation: `Xác định đỉnh parabol, chiều biến thiên và dấu tam thức bậc hai.`,
      difficulty: 'ThongHieu',
    };
  }

  // ck2
  const elipTriples: Array<[number, number, number]> = [
    [5, 3, 4],
    [5, 4, 3],
    [10, 6, 8],
    [13, 5, 12],
    [13, 12, 5],
  ];
  const [a, b, c] = elipTriples[randInt(0, elipTriples.length - 1, rng)];
  return {
    id,
    prompt: `Trong mặt phẳng $Oxy$, cho elip $(E): \\dfrac{x^2}{${a * a}} + \\dfrac{y^2}{${b * b}} = 1$. Xét tính đúng sai của các khẳng định sau:`,
    statements: [
      {
        label: 'a',
        text: `Độ dài trục lớn của $(E)$ bằng $${2 * a}$.`,
        isTrue: true,
        explanation: `$a^2 = ${a * a} \\Rightarrow a = ${a} \\Rightarrow 2a = ${2 * a}$.`,
      },
      {
        label: 'b',
        text: `Độ dài trục nhỏ của $(E)$ bằng $${2 * b}$.`,
        isTrue: true,
        explanation: `$b^2 = ${b * b} \\Rightarrow b = ${b} \\Rightarrow 2b = ${2 * b}$.`,
      },
      {
        label: 'c',
        text: `Tiêu cự của elip $(E)$ bằng $${2 * c}$.`,
        isTrue: true,
        explanation: `$c = \\sqrt{${a * a} - ${b * b}} = ${c} \\Rightarrow 2c = ${2 * c}$.`,
      },
      {
        label: 'd',
        text: `Elip $(E)$ có một tiêu điểm là $F_2(${a}; 0)$.`,
        isTrue: false,
        explanation: `Tiêu điểm là $F_1(-${c}; 0)$ và $F_2(${c}; 0)$, không phải $(${a}; 0)$.`,
      },
    ],
    explanation: `Áp dụng $c^2 = a^2 - b^2$ của elip chính tắc.`,
    difficulty: 'NhanBiet',
  };
}

export function generateProceduralShortAnswer(
  term: ExamTerm,
  variantIndex: number,
  rng: () => number
): ShortAnswerQuestion {
  const id = `proc-sa-${term}-${variantIndex}-${randInt(100, 999, rng)}`;

  if (term === 'gk1') {
    if (variantIndex % 2 === 0) {
      const a = randInt(-2, 2, rng);
      const b = a + randInt(2, 5, rng);
      const sum = ((b - a + 1) * (a + b)) / 2;
      const coeffB = -(a + b);
      const coeffC = a * b;
      return {
        id,
        prompt: `Cho tập hợp $X = \\{x \\in \\mathbb{Z} \\mid x^2 ${fmtSigned(coeffB)}x ${fmtSigned(coeffC)} \\le 0\\}$. Tính tổng tất cả các phần tử của tập $X$.`,
        correctAnswer: String(sum),
        explanation: `Giải $x^2 ${fmtSigned(coeffB)}x ${fmtSigned(coeffC)} \\le 0 \\Leftrightarrow ${a} \\le x \\le ${b}$. Các số nguyên là $${a}; \\dots; ${b}$ có tổng bằng $${sum}$.`,
        difficulty: 'ThongHieu',
      };
    }

    const total = randInt(40, 48, rng);
    const math = randInt(22, 30, rng);
    const lit = randInt(18, 26, rng);
    const both = randInt(6, 12, rng);
    const neither = total - (math + lit - both);
    return {
      id,
      prompt: `Một lớp học có $${total}$ học sinh, trong đó có $${math}$ bạn thích môn Toán, $${lit}$ bạn thích môn Văn và $${both}$ bạn thích cả hai môn. Hỏi có bao nhiêu học sinh không thích cả Toán lẫn Văn?`,
      correctAnswer: String(neither),
      explanation: `Số học sinh thích ít nhất một môn là $${math} + ${lit} - ${both} = ${math + lit - both}$. Số bạn không thích môn nào là $${total} - ${math + lit - both} = ${neither}$.`,
      difficulty: 'ThongHieu',
    };
  }

  if (term === 'ck1') {
    if (variantIndex % 2 === 0) {
      const p = randInt(2, 7, rng);
      const q = randInt(2, 6, rng);
      const m = 2 * p;
      return {
        id,
        prompt: `Trong mặt phẳng $Oxy$, cho $\\vec{a} = (${p}; -${q})$ và $\\vec{b} = (${2 * q}; m)$. Tìm giá trị của $m$ để $\\vec{a} \\perp \\vec{b}$.`,
        correctAnswer: String(m),
        explanation: `$\\vec{a} \\perp \\vec{b} \\Leftrightarrow ${p}\\cdot ${2 * q} - ${q}m = 0 \\Leftrightarrow m = ${m}$.`,
        difficulty: 'NhanBiet',
      };
    }

    const c = randInt(5, 15, rng);
    const d = randInt(1, 4, rng);
    const variance = 2 * d * d;
    return {
      id,
      prompt: `Cho mẫu số liệu gồm $5$ giá trị: $${c - 2 * d}; ${c - d}; ${c}; ${c + d}; ${c + 2 * d}$. Tính phương sai $s^2$ của mẫu số liệu trên.`,
      correctAnswer: String(variance),
      explanation: `Số trung bình $\\bar{x} = ${c}$. Phương sai $s^2 = \\dfrac{(-${2 * d})^2 + (-${d})^2 + 0 + ${d}^2 + ${2 * d}^2}{5} = ${variance}$.`,
      difficulty: 'ThongHieu',
    };
  }

  if (term === 'gk2') {
    if (variantIndex % 2 === 0) {
      const k = randInt(1, 6, rng);
      const minVal = randInt(-5, 9, rng);
      const c = minVal + k * k;
      return {
        id,
        prompt: `Tìm giá trị nhỏ nhất của hàm số $y = x^2 - ${2 * k}x ${fmtSigned(c)}$ trên $\\mathbb{R}$.`,
        correctAnswer: String(minVal),
        explanation: `$y = (x - ${k})^2 ${fmtSigned(minVal)} \\ge ${minVal}\\; \\forall x \\in \\mathbb{R}$. Giá trị nhỏ nhất bằng $${minVal}$.`,
        difficulty: 'NhanBiet',
      };
    }

    const scale = randInt(2, 8, rng);
    return {
      id,
      prompt: `Tính khoảng cách từ gốc tọa độ $O(0; 0)$ đến đường thẳng $\\Delta: 3x - 4y + ${5 * scale} = 0$.`,
      correctAnswer: String(scale),
      explanation: `$d(O, \\Delta) = \\dfrac{|${5 * scale}|}{\\sqrt{3^2 + (-4)^2}} = \\dfrac{${5 * scale}}{5} = ${scale}$.`,
      difficulty: 'NhanBiet',
    };
  }

  // ck2
  if (variantIndex % 2 === 0) {
    const a = randInt(3, 7, rng);
    const b = randInt(1, 2, rng);
    const n = randInt(3, 5, rng);
    const ans = Math.pow(a - b, n);
    return {
      id,
      prompt: `Tìm tổng tất cả các hệ số trong khai triển nhị thức $(${a}x - ${b})^${n}$.`,
      correctAnswer: String(ans),
      explanation: `Thay $x = 1$, tổng tất cả các hệ số bằng $(${a}\\cdot 1 - ${b})^${n} = ${a - b}^${n} = ${ans}$.`,
      difficulty: 'ThongHieu',
    };
  }

  const r = randInt(4, 7, rng);
  const b = randInt(3, 6, rng);
  const tot = r + b;
  const numRaw = (r * (r - 1)) / 2;
  const denRaw = (tot * (tot - 1)) / 2;
  const g = gcd(numRaw, denRaw);
  const fracStr = `${numRaw / g}/${denRaw / g}`;
  return {
    id,
    prompt: `Một hộp chứa $${r}$ viên bi đỏ và $${b}$ viên bi xanh. Lấy ngẫu nhiên đồng thời $2$ viên bi. Tính xác suất để lấy được $2$ viên bi đều màu đỏ (viết dưới dạng phân số tối giản $a/b$).`,
    correctAnswer: fracStr,
    unitHint: 'Nhập phân số tối giản, ví dụ 3/14',
    explanation: `$n(\\Omega) = C_{${tot}}^2 = ${denRaw}$, $n(A) = C_{${r}}^2 = ${numRaw} \\Rightarrow P(A) = \\dfrac{${numRaw}}{${denRaw}} = \\dfrac{${numRaw / g}}{${denRaw / g}}$.`,
    difficulty: 'ThongHieu',
  };
}

export function generateProceduralEssay(
  term: ExamTerm,
  variantIndex: number,
  rng: () => number
): EssayQuestion {
  const id = `proc-es-${term}-${variantIndex}-${randInt(100, 999, rng)}`;

  if (term === 'gk1') {
    const a = randInt(-6, -2, rng);
    const b = randInt(2, 6, rng);
    const c = randInt(-1, 1, rng);
    const d = b + randInt(2, 5, rng);
    return {
      id,
      prompt: `Cho hai tập hợp $A = [${a}; ${b})$ và $B = (${c}; ${d}]$. Xác định các tập hợp $A \\cap B$, $A \\cup B$, $A \\setminus B$ và $C_{\\mathbb{R}}A$.`,
      maxPoints: 0.5,
      solution: `$A \\cap B = (${c}; ${b})$; $A \\cup B = [${a}; ${d}]$; $A \\setminus B = [${a}; ${c}]$; $C_{\\mathbb{R}}A = (-\\infty; ${a}) \\cup [${b}; +\\infty)$.`,
      rubric: 'Mỗi phép toán đúng (giao, hợp, hiệu, phần bù) được 0.125đ, yêu cầu đúng ngoặc tròn/vuông.',
      difficulty: 'NhanBiet',
    };
  }

  if (term === 'ck1') {
    const ax = randInt(-3, 2, rng);
    const ay = randInt(-2, 3, rng);
    const bx = ax + randInt(2, 5, rng);
    const by = ay + randInt(1, 4, rng);
    const cx = ax + randInt(1, 4, rng);
    const cy = ay - randInt(2, 4, rng);
    const dx = ax + cx - bx;
    const dy = ay + cy - by;
    return {
      id,
      prompt: `Trong mặt phẳng $Oxy$, cho ba điểm $A(${ax}; ${ay}), B(${bx}; ${by}), C(${cx}; ${cy})$. Chứng minh $A, B, C$ không thẳng hàng và tìm tọa độ điểm $D$ sao cho $ABCD$ là hình bình hành.`,
      maxPoints: 0.5,
      solution: `$\\overrightarrow{AB} = (${bx - ax}; ${by - ay})$, $\\overrightarrow{AC} = (${cx - ax}; ${cy - ay})$ không cùng phương nên $A, B, C$ không thẳng hàng. Để $ABCD$ là hình bình hành thì $\\overrightarrow{AB} = \\overrightarrow{DC} \\Rightarrow D(${dx}; ${dy})$.`,
      rubric: 'Chứng minh không thẳng hàng (0.2đ); thiết lập đúng vectơ AB = DC và tìm ra D (0.3đ).',
      difficulty: 'ThongHieu',
    };
  }

  if (term === 'gk2') {
    const r1 = randInt(-3, 1, rng);
    const r2 = randInt(2, 6, rng);
    const b = -(r1 + r2);
    const c = r1 * r2;
    return {
      id,
      prompt: `Giải bất phương trình bậc hai $-x^2 ${fmtSigned(-b)}x ${fmtSigned(-c)} > 0$ và tìm tập xác định của hàm số $y = \\sqrt{-x^2 ${fmtSigned(-b)}x ${fmtSigned(-c)}}$.`,
      maxPoints: 0.5,
      solution: `Tam thức $-x^2 ${fmtSigned(-b)}x ${fmtSigned(-c)}$ có $a = -1 < 0$ và hai nghiệm $x = ${r1}, x = ${r2}$. Vậy bất phương trình có tập nghiệm $(${r1}; ${r2})$ và tập xác định của hàm số là $D = [${r1}; ${r2}]$.`,
      rubric: 'Giải đúng nghiệm BPT (0.3đ); tìm đúng tập xác định (0.2đ).',
      difficulty: 'NhanBiet',
    };
  }

  // ck2
  const cx = randInt(-3, 4, rng);
  const cy = randInt(-3, 4, rng);
  const k = randInt(1, 4, rng);
  const dVal = 3 * cx - 4 * cy;
  const cLine = 5 * k - dVal;
  return {
    id,
    prompt: `Trong mặt phẳng $Oxy$, viết phương trình đường tròn $(C)$ có tâm $I(${cx}; ${cy})$ và tiếp xúc với đường thẳng $\\Delta: 3x - 4y ${fmtSigned(cLine)} = 0$.`,
    maxPoints: 0.5,
    solution: `Bán kính $R = d(I, \\Delta) = \\dfrac{|3(${cx}) - 4(${cy}) ${fmtSigned(cLine)}|}{\\sqrt{3^2 + (-4)^2}} = \\dfrac{${5 * k}}{5} = ${k}$. Phương trình đường tròn $(C)$: $(x - (${cx}))^2 + (y - (${cy}))^2 = ${k * k}$.`,
    rubric: `Tính đúng bán kính R = ${k} (0.3đ); viết đúng phương trình đường tròn (0.2đ).`,
    difficulty: 'ThongHieu',
  };
}
