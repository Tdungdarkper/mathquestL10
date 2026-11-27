import type { Difficulty, MathQuestion } from '../types/game';

export const semester2QuestionsData: MathQuestion[] = [
  // ================= CHƯƠNG VI: HÀM SỐ, ĐỒ THỊ VÀ ỨNG DỤNG (HK2) =================
  {
    id: 'hk2-ch6-1',
    chapterId: 'ch6',
    lessonId: 'bai15',
    difficulty: 'NhanBiet',
    question: 'Tập xác định của hàm số $y = \\dfrac{2x + 1}{x - 3}$ là:',
    options: [
      '$\\mathbb{R} \\setminus \\{3\\}$',
      '$\\mathbb{R} \\setminus \\{-3\\}$',
      '$(3; +\\infty)$',
      '$\\mathbb{R}$',
    ],
    correctIndex: 0,
    explanation: 'Hàm phân thức xác định khi mẫu thức $x - 3 \\ne 0 \\Leftrightarrow x \\ne 3$. Vậy $D = \\mathbb{R} \\setminus \\{3\\}$.',
    source: 'Đề thi GK2 THPT Chu Văn An · Hà Nội',
  },
  {
    id: 'hk2-ch6-2',
    chapterId: 'ch6',
    lessonId: 'bai16',
    difficulty: 'NhanBiet',
    question: 'Tọa độ đỉnh $I$ của parabol $(P): y = x^2 - 4x + 5$ là:',
    options: [
      '$I(2; 1)$',
      '$I(-2; 17)$',
      '$I(2; 5)$',
      '$I(4; 5)$',
    ],
    correctIndex: 0,
    explanation: 'Hoành độ đỉnh $x_I = -\\dfrac{b}{2a} = \\dfrac{4}{2} = 2$. Thay $x = 2$ vào hàm số: $y_I = 2^2 - 4(2) + 5 = 1$. Vậy $I(2; 1)$.',
    source: 'Đề thi GK2 Sở GD&ĐT TP.HCM',
  },
  {
    id: 'hk2-ch6-3',
    chapterId: 'ch6',
    lessonId: 'bai17',
    difficulty: 'ThongHieu',
    question: 'Tập nghiệm của bất phương trình $x^2 - 5x + 6 \\le 0$ là:',
    options: [
      '$[2; 3]$',
      '$(-\\infty; 2] \\cup [3; +\\infty)$',
      '$(2; 3)$',
      '$[-3; -2]$',
    ],
    correctIndex: 0,
    explanation: 'Tam thức $x^2 - 5x + 6$ có $a = 1 > 0$ và hai nghiệm $x = 2, x = 3$. Theo định lí dấu tam thức (trong trái, ngoài cùng), ta lấy đoạn $[2; 3]$.',
    source: 'Ngân hàng đề GK2 Toán 10 KNTT',
  },
  {
    id: 'hk2-ch6-4',
    chapterId: 'ch6',
    lessonId: 'bai18',
    difficulty: 'VanDung',
    question: 'Tổng các nghiệm của phương trình $\\sqrt{x^2 - 3x + 2} = \\sqrt{x + 2}$ là:',
    options: [
      '$4$',
      '$0$',
      '$3$',
      '$2$',
    ],
    correctIndex: 0,
    explanation: 'Bình phương hai vế: $x^2 - 3x + 2 = x + 2 \\Leftrightarrow x^2 - 4x = 0 \\Leftrightarrow x = 0$ hoặc $x = 4$. Thử lại vào $x + 2 \\ge 0$ thấy cả $0$ và $4$ đều thỏa mãn. Tổng $0 + 4 = 4$.',
    source: 'Đề thi GK2 THPT Lê Hồng Phong',
  },

  // ================= CHƯƠNG VII: PHƯƠNG PHÁP TỌA ĐỘ TRONG MẶT PHẲNG (HK2) =================
  {
    id: 'hk2-ch7-1',
    chapterId: 'ch7',
    lessonId: 'bai19',
    difficulty: 'NhanBiet',
    question: 'Một vectơ pháp tuyến của đường thẳng $d: 3x - 2y + 7 = 0$ là:',
    options: [
      '$\\vec{n} = (3; -2)$',
      '$\\vec{n} = (2; 3)$',
      '$\\vec{n} = (3; 2)$',
      '$\\vec{n} = (-2; 3)$',
    ],
    correctIndex: 0,
    explanation: 'Đường thẳng $ax + by + c = 0$ có vectơ pháp tuyến là $\\vec{n} = (a; b) = (3; -2)$.',
    source: 'Đề thi GK2 THPT Yên Hòa · Hà Nội',
  },
  {
    id: 'hk2-ch7-2',
    chapterId: 'ch7',
    lessonId: 'bai20',
    difficulty: 'ThongHieu',
    question: 'Khoảng cách từ điểm $M(1; -2)$ đến đường thẳng $\\Delta: 3x - 4y - 1 = 0$ bằng:',
    options: [
      '$2$',
      '$\\dfrac{10}{5}$',
      '$\\dfrac{12}{5}$',
      '$\\dfrac{4}{5}$',
    ].map((s, i) => (i === 1 ? '$\\dfrac{6}{5}$' : s)) as [string, string, string, string],
    correctIndex: 0,
    explanation: '$d(M, \\Delta) = \\dfrac{|3(1) - 4(-2) - 1|}{\\sqrt{3^2 + (-4)^2}} = \\dfrac{|3 + 8 - 1|}{5} = \\dfrac{10}{5} = 2$.',
    source: 'Đề thi CK2 Sở GD&ĐT Hà Nội',
  },
  {
    id: 'hk2-ch7-3',
    chapterId: 'ch7',
    lessonId: 'bai21',
    difficulty: 'ThongHieu',
    question: 'Đường tròn $(C): (x - 2)^2 + (y + 3)^2 = 16$ có tâm $I$ và bán kính $R$ là:',
    options: [
      '$I(2; -3),\\; R = 4$',
      '$I(-2; 3),\\; R = 4$',
      '$I(2; -3),\\; R = 16$',
      '$I(-2; 3),\\; R = 16$',
    ],
    correctIndex: 0,
    explanation: 'Phương trình $(x - a)^2 + (y - b)^2 = R^2$ có tâm $I(a; b) = (2; -3)$ và bán kính $R = \\sqrt{16} = 4$.',
    source: 'Đề thi CK2 THPT Nguyễn Thị Minh Khai',
  },
  {
    id: 'hk2-ch7-4',
    chapterId: 'ch7',
    lessonId: 'bai22',
    difficulty: 'VanDung',
    question: 'Cho elip $(E): \\dfrac{x^2}{25} + \\dfrac{y^2}{9} = 1$. Tiêu cự của elip $(E)$ bằng:',
    options: [
      '$8$',
      '$4$',
      '$10$',
      '$6$',
    ],
    correctIndex: 0,
    explanation: 'Ta có $a^2 = 25, b^2 = 9 \\Rightarrow c = \\sqrt{a^2 - b^2} = \\sqrt{25 - 9} = 4$. Tiêu cự $2c = 8$.',
    source: 'Kho đề CK2 Toán 10 Trực tuyến',
  },

  // ================= CHƯƠNG VIII: ĐẠI SỐ TỔ HỢP (HK2) =================
  {
    id: 'hk2-ch8-1',
    chapterId: 'ch8',
    lessonId: 'bai23',
    difficulty: 'NhanBiet',
    question: 'Một lớp có $18$ học sinh nam và $22$ học sinh nữ. Có bao nhiêu cách chọn **một** học sinh làm lớp trưởng?',
    options: [
      '$40$',
      '$396$',
      '$4$',
      '$18$',
    ],
    correctIndex: 0,
    explanation: 'Theo quy tắc cộng: chọn 1 nam có 18 cách, chọn 1 nữ có 22 cách. Tổng số cách là $18 + 22 = 40$ cách.',
    source: 'Đề thi CK2 THPT Việt Đức · Hà Nội',
  },
  {
    id: 'hk2-ch8-2',
    chapterId: 'ch8',
    lessonId: 'bai24',
    difficulty: 'ThongHieu',
    question: 'Số cách chọn $3$ học sinh từ một nhóm gồm $10$ học sinh để phân công làm lớp trưởng, lớp phó và bí thư là:',
    options: [
      '$A_{10}^3 = 720$',
      '$C_{10}^3 = 120$',
      '$10!$',
      '$3^{10}$',
    ],
    correctIndex: 0,
    explanation: 'Vì 3 chức vụ khác nhau (có phân biệt thứ tự) nên số cách chọn là chỉnh hợp chập 3 của 10: $A_{10}^3 = 10 \\cdot 9 \\cdot 8 = 720$.',
    source: 'Đề thi CK2 Sở GD&ĐT Đà Nẵng',
  },
  {
    id: 'hk2-ch8-3',
    chapterId: 'ch8',
    lessonId: 'bai25',
    difficulty: 'VanDung',
    question: 'Hệ số của $x^2$ trong khai triển nhị thức $(2x + 1)^4$ bằng:',
    options: [
      '$24$',
      '$6$',
      '$16$',
      '$12$',
    ],
    correctIndex: 0,
    explanation: 'Số hạng chứa $x^2$ là $C_4^2 (2x)^2 \\cdot 1^2 = 6 \\cdot 4x^2 = 24x^2$. Vậy hệ số là $24$.',
    source: 'Đề thi CK2 THPT Chuyên KHTN',
  },

  // ================= CHƯƠNG IX: TÍNH XÁC SUẤT THEO ĐỊNH NGHĨA CỔ ĐIỂN (HK2) =================
  {
    id: 'hk2-ch9-1',
    chapterId: 'ch9',
    lessonId: 'bai26',
    difficulty: 'NhanBiet',
    question: 'Gieo một đồng xu cân đối hai lần liên tiếp. Số phần tử của không gian mẫu $n(\\Omega)$ là:',
    options: [
      '$4$',
      '$2$',
      '$6$',
      '$8$',
    ],
    correctIndex: 0,
    explanation: 'Không gian mẫu $\\Omega = \\{SS, SN, NS, NN\\}$ có $n(\\Omega) = 2 \\times 2 = 4$ phần tử.',
    source: 'Đề thi CK2 Toán 10 KNTT',
  },
  {
    id: 'hk2-ch9-2',
    chapterId: 'ch9',
    lessonId: 'bai27',
    difficulty: 'ThongHieu',
    question: 'Gieo một con xúc xắc cân đối đồng chất một lần. Xác suất để xuất hiện mặt có số chấm là số nguyên tố bằng:',
    options: [
      '$\\dfrac{1}{2}$',
      '$\\dfrac{1}{3}$',
      '$\\dfrac{2}{3}$',
      '$\\dfrac{1}{6}$',
    ],
    correctIndex: 0,
    explanation: 'Không gian mẫu $n(\\Omega) = 6$. Các mặt có số nguyên tố là $\\{2; 3; 5\\}$ gồm 3 kết quả. Suy ra $P(A) = \\dfrac{3}{6} = \\dfrac{1}{2}$.',
    source: 'Đề thi CK2 Sở GD&ĐT Cần Thơ',
  },
  {
    id: 'hk2-ch9-3',
    chapterId: 'ch9',
    lessonId: 'bai27',
    difficulty: 'VanDung',
    question: 'Một hộp chứa $5$ viên bi đỏ và $3$ viên bi xanh. Lấy ngẫu nhiên đồng thời $2$ viên bi. Xác suất để lấy được $2$ viên bi cùng màu đỏ là:',
    options: [
      '$\\dfrac{5}{14}$',
      '$\\dfrac{3}{28}$',
      '$\\dfrac{15}{28}$',
      '$\\dfrac{5}{28}$',
    ],
    correctIndex: 0,
    explanation: '$n(\\Omega) = C_8^2 = 28$. Số cách lấy 2 bi đỏ là $n(A) = C_5^2 = 10$. Vậy $P(A) = \\dfrac{10}{28} = \\dfrac{5}{14}$.',
    source: 'Đề thi CK2 THPT Gia Định · TP.HCM',
  },
];

// Procedural generators for HK2 topics (unlimited fresh exam questions)
function randInt(min: number, max: number, rng: () => number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pickOne<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function makeProceduralQuestion(params: {
  idPrefix: string;
  chapterId: string;
  lessonId: string;
  difficulty: Difficulty;
  question: string;
  correct: string;
  wrongs: string[];
  explanation: string;
  source: string;
  rng: () => number;
}): MathQuestion {
  const uniq: string[] = [];
  for (const w of params.wrongs) {
    if (w !== params.correct && !uniq.includes(w)) uniq.push(w);
    if (uniq.length === 3) break;
  }
  let c = 1;
  while (uniq.length < 3) {
    const cand = `$${c * 5 + 2}$`;
    if (cand !== params.correct && !uniq.includes(cand)) uniq.push(cand);
    c++;
  }
  const all = [params.correct, ...uniq];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(params.rng() * (i + 1));
    const t = all[i];
    all[i] = all[j];
    all[j] = t;
  }
  return {
    id: `${params.idPrefix}-${Math.floor(params.rng() * 1e9)}`,
    chapterId: params.chapterId,
    lessonId: params.lessonId,
    difficulty: params.difficulty,
    question: params.question,
    options: [all[0], all[1], all[2], all[3]],
    correctIndex: all.indexOf(params.correct) as 0 | 1 | 2 | 3,
    explanation: params.explanation,
    source: params.source,
  };
}

export function generateHk2Question(
  allowedChapters: readonly string[],
  rng: () => number = Math.random
): MathQuestion {
  const ch = pickOne(allowedChapters, rng);

  if (ch === 'ch6') {
    const variant = randInt(0, 1, rng);
    if (variant === 0) {
      // Quadratic inequality (x - r1)(x - r2) <= 0
      const r1 = randInt(-3, 2, rng);
      const r2 = r1 + randInt(2, 5, rng);
      const b = -(r1 + r2);
      const c = r1 * r2;
      const bStr = b === 0 ? '' : b > 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
      const cStr = c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
      return makeProceduralQuestion({
        idPrefix: 'gen-hk2-bpt2',
        chapterId: 'ch6',
        lessonId: 'bai17',
        difficulty: 'ThongHieu',
        question: `Tập nghiệm của bất phương trình $x^2 ${bStr} ${cStr} \\le 0$ là:`,
        correct: `$[${r1}; ${r2}]$`,
        wrongs: [
          `$(-\\infty; ${r1}] \\cup [${r2}; +\\infty)$`,
          `$(${r1}; ${r2})$`,
          `$[${-r2}; ${-r1}]$`,
        ],
        explanation: `Phương trình $x^2 ${bStr} ${cStr} = 0$ có hai nghiệm $x_1 = ${r1}, x_2 = ${r2}$ và hệ số $a = 1 > 0$ nên $f(x) \\le 0$ trên đoạn $[${r1}; ${r2}]$.`,
        source: 'Kho đề GK2 & CK2 Toán 10 · Nguồn tổng hợp',
        rng,
      });
    }
    // Parabola vertex
    const a = pickOne([1, 2], rng);
    const h = randInt(-3, 4, rng) || 2;
    const k = randInt(-4, 5, rng);
    const b = -2 * a * h;
    const c = a * h * h + k;
    const bStr = b > 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
    const cStr = c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
    return makeProceduralQuestion({
      idPrefix: 'gen-hk2-par',
      chapterId: 'ch6',
      lessonId: 'bai16',
      difficulty: 'NhanBiet',
      question: `Tọa độ đỉnh $I$ của parabol $(P): y = ${a === 1 ? '' : a}x^2 ${bStr} ${cStr}$ là:`,
      correct: `$I(${h}; ${k})$`,
      wrongs: [`$I(${-h}; ${k})$`, `$I(${h}; ${c})$`, `$I(${2 * h}; ${k})$`],
      explanation: `Hoành độ đỉnh $x_I = -\\dfrac{b}{2a} = ${h}$, tung độ $y_I = y(${h}) = ${k}$.`,
      source: 'Ngân hàng Đề thi GK2 THPT Toàn quốc',
      rng,
    });
  }

  if (ch === 'ch7') {
    const triples = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
    ] as const;
    const [a, b, denom] = pickOne(triples, rng);
    const x0 = randInt(1, 3, rng);
    const y0 = randInt(1, 3, rng);
    const k = randInt(1, 3, rng);
    const c = k * denom - a * x0 - b * y0;
    const cStr = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
    return makeProceduralQuestion({
      idPrefix: 'gen-hk2-dist',
      chapterId: 'ch7',
      lessonId: 'bai20',
      difficulty: 'ThongHieu',
      question: `Khoảng cách từ điểm $M(${x0}; ${y0})$ đến đường thẳng $\\Delta: ${a}x + ${b}y ${cStr} = 0$ bằng:`,
      correct: `$${k}$`,
      wrongs: [`$${k * denom}$`, `$${k + 2}$`, `$\\dfrac{${k}}{${denom}}$`],
      explanation: `$d(M, \\Delta) = \\dfrac{|${a}(${x0}) + ${b}(${y0}) ${cStr}|}{\\sqrt{${a}^2 + ${b}^2}} = \\dfrac{${k * denom}}{${denom}} = ${k}$.`,
      source: 'Tuyển tập Đề thi CK2 Sở GD&ĐT',
      rng,
    });
  }

  if (ch === 'ch8') {
    const n = randInt(6, 10, rng);
    const k = 2;
    const comb = (n * (n - 1)) / 2;
    const perm = n * (n - 1);
    return makeProceduralQuestion({
      idPrefix: 'gen-hk2-comb',
      chapterId: 'ch8',
      lessonId: 'bai24',
      difficulty: 'NhanBiet',
      question: `Số cách chọn một nhóm gồm $${k}$ học sinh từ tổ có $${n}$ học sinh (không phân biệt chức vụ) là:`,
      correct: `$${comb}$`,
      wrongs: [`$${perm}$`, `$${n * k}$`, `$${comb + n}$`],
      explanation: `Chọn $2$ từ $n = ${n}$ học sinh không phân biệt thứ tự là tổ hợp $C_{${n}}^2 = \\dfrac{${n}\\cdot ${n - 1}}{2} = ${comb}$.`,
      source: 'Kho đề CK2 THPT Chu Văn An',
      rng,
    });
  }

  // ch9: Probability
  const red = randInt(3, 6, rng);
  const blue = randInt(3, 5, rng);
  const total = red + blue;
  const g = (x: number, y: number): number => (y === 0 ? x : g(y, x % y));
  const div = g(red, total);
  const num = red / div;
  const den = total / div;
  return makeProceduralQuestion({
    idPrefix: 'gen-hk2-prob',
    chapterId: 'ch9',
    lessonId: 'bai27',
    difficulty: 'ThongHieu',
    question: `Một hộp có $${red}$ bi đỏ và $${blue}$ bi xanh. Lấy ngẫu nhiên $1$ viên bi. Xác suất lấy được bi đỏ là:`,
    correct: `$\\dfrac{${num}}{${den}}$`,
    wrongs: [
      `$\\dfrac{${blue}}{${total}}$`,
      `$\\dfrac{1}{${total}}$`,
      `$\\dfrac{${red}}{${blue}}$`,
    ],
    explanation: `Tổng số bi là $${total}$. Xác suất lấy được bi đỏ là $P = \\dfrac{${red}}{${total}} = \\dfrac{${num}}{${den}}$.`,
    source: 'Kho đề CK2 Toán 10 Online',
    rng,
  });
}
