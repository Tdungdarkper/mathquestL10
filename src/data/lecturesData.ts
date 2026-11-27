import type { LessonLecture } from '../types/game';

export const LECTURES_DATA: LessonLecture[] = [
  // ================= CHƯƠNG I: MỆNH ĐỀ VÀ TẬP HỢP (HK1) =================
  {
    id: 'bai1',
    chapterId: 'ch1',
    chapterTitle: 'Chương I: Mệnh đề và Tập hợp',
    semester: 1,
    lessonNumber: 1,
    title: 'Mệnh đề',
    summary:
      'Mệnh đề là một khẳng định có tính đúng hoặc sai (không thể vừa đúng vừa sai). Bài học giúp nắm vững mệnh đề chứa biến, mệnh đề phủ định, kéo theo, tương đương và các kí hiệu lượng từ $\\forall$, $\\exists$.',
    keyFormulas: [
      {
        title: 'Mệnh đề phủ định',
        content:
          'Phủ định của mệnh đề $P$ kí hiệu là $\\overline{P}$. $P$ đúng khi $\\overline{P}$ sai và ngược lại.',
      },
      {
        title: 'Mệnh đề kéo theo & đảo',
        content:
          '$P \\Rightarrow Q$ chỉ sai khi $P$ đúng và $Q$ sai. Mệnh đề đảo là $Q \\Rightarrow P$.',
      },
      {
        title: 'Mệnh đề tương đương',
        content:
          '$P \\Leftrightarrow Q$ đúng khi $P$ và $Q$ cùng đúng hoặc cùng sai ($P$ là điều kiện cần và đủ để có $Q$).',
      },
      {
        title: 'Phủ định lượng từ',
        content:
          '$$\\overline{\\forall x \\in X, P(x)} \\equiv \\exists x \\in X, \\overline{P(x)} \\qquad \\overline{\\exists x \\in X, P(x)} \\equiv \\forall x \\in X, \\overline{P(x)}$$',
      },
    ],
    methods: [
      'Khi phủ định câu có lượng từ: đổi $\\forall \\leftrightarrow \\exists$, đồng thời phủ định vị từ ($= \\leftrightarrow \\ne$, $> \\leftrightarrow \\le$, $< \\leftrightarrow \\ge$).',
      'Với mệnh đề kéo theo $P \\Rightarrow Q$: $P$ là **điều kiện đủ** để có $Q$, còn $Q$ là **điều kiện cần** để có $P$.',
      'Để bác bỏ mệnh đề $\\forall x \\in X, P(x)$, chỉ cần chỉ ra một phản ví dụ $x_0 \\in X$ làm $P(x_0)$ sai.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Phủ định mệnh đề chứa lượng từ',
        problem:
          'Lập mệnh đề phủ định của mệnh đề $P$: "$\\forall x \\in \\mathbb{R}, x^2 - 2x + 2 > 0$" và xét tính đúng sai của $P$.',
        solution:
          'Phủ định của $\\forall$ là $\\exists$, phủ định của $>$ là $\\le$. Do đó $\\overline{P}$: "$\\exists x \\in \\mathbb{R}, x^2 - 2x + 2 \\le 0$". Vì $x^2 - 2x + 2 = (x - 1)^2 + 1 \\ge 1 > 0\\; \\forall x \\in \\mathbb{R}$ nên $P$ **đúng** và $\\overline{P}$ **sai**.',
      },
      {
        title: 'Ví dụ 2: Phát biểu điều kiện cần, điều kiện đủ',
        problem:
          'Cho định lí: "Nếu tứ giác là hình vuông thì tứ giác có hai đường chéo vuông góc". Phát biểu lại bằng thuật ngữ điều kiện cần, điều kiện đủ.',
        solution:
          'Đặt $P$: "Tứ giác là hình vuông", $Q$: "Tứ giác có hai đường chéo vuông góc". Ta có: "Tứ giác là hình vuông là **điều kiện đủ** để tứ giác có hai đường chéo vuông góc" hoặc "Tứ giác có hai đường chéo vuông góc là **điều kiện cần** để nó là hình vuông".',
      },
    ],
  },
  {
    id: 'bai2',
    chapterId: 'ch1',
    chapterTitle: 'Chương I: Mệnh đề và Tập hợp',
    semester: 1,
    lessonNumber: 2,
    title: 'Tập hợp và các phép toán trên tập hợp',
    summary:
      'Làm quen với tập hợp, tập con, tập bằng nhau, các tập con thường dùng của $\\mathbb{R}$ (khoảng, đoạn, nửa khoảng) và 4 phép toán: giao, hợp, hiệu, phần bù.',
    keyFormulas: [
      {
        title: 'Các phép toán tập hợp',
        content:
          '$$A \\cap B = \\{x \\mid x \\in A \\text{ và } x \\in B\\}, \\quad A \\cup B = \\{x \\mid x \\in A \\text{ hoặc } x \\in B\\}$$',
      },
      {
        title: 'Hiệu và phần bù',
        content:
          '$$A \\setminus B = \\{x \\mid x \\in A \\text{ và } x \\notin B\\}, \\quad C_E A = E \\setminus A \\text{ (với } A \\subset E\\text{)}$$',
      },
      {
        title: 'Công thức đếm phần tử',
        content: '$$n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$$',
      },
    ],
    methods: [
      'Với tập hợp số thực, luôn vẽ **trục số** và gạch bỏ phần không thuộc tập hợp trước khi lấy giao, hợp, hiệu.',
      'Chú ý dấu ngoặc tại đầu mút: điểm $a \\in A \\setminus B$ khi $a \\in A$ và $a \\notin B$ (đổi ngoặc tròn $\\leftrightarrow$ vuông khi lấy hiệu hoặc phần bù).',
      'Bài toán thực tế đếm học sinh thích môn học: dùng sơ đồ Ven hoặc công thức $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Phép toán trên các khoảng, đoạn',
        problem: 'Cho $A = [-2; 4)$ và $B = (1; 6]$. Tìm $A \\cap B$, $A \\cup B$ và $A \\setminus B$.',
        solution:
          'Biểu diễn trên trục số: $A \\cap B = (1; 4)$; $A \\cup B = [-2; 6]$; $A \\setminus B = [-2; 1]$ (vì $1 \\notin B$ nên $1 \\in A \\setminus B$).',
      },
      {
        title: 'Ví dụ 2: Ứng dụng công thức đếm phần tử',
        problem:
          'Lớp 10A có $42$ học sinh, trong đó $25$ bạn thích bóng đá, $20$ bạn thích cầu lông và $8$ bạn thích cả hai môn. Hỏi có bao nhiêu bạn không thích môn nào?',
        solution:
          'Số học sinh thích ít nhất một trong hai môn là $25 + 20 - 8 = 37$ (bạn). Số học sinh không thích môn nào là $42 - 37 = 5$ (bạn).',
      },
    ],
  },

  // ================= CHƯƠNG II: BẤT PHƯƠNG TRÌNH & HỆ BPT BẬC NHẤT HAI ẨN (HK1) =================
  {
    id: 'bai3',
    chapterId: 'ch2',
    chapterTitle: 'Chương II: Bất phương trình và Hệ BPT bậc nhất hai ẩn',
    semester: 1,
    lessonNumber: 3,
    title: 'Bất phương trình bậc nhất hai ẩn',
    summary:
      'Bất phương trình bậc nhất hai ẩn có dạng $ax + by \\le c$ (hoặc $<, >, \\ge$) với $a, b$ không đồng thời bằng $0$. Miền nghiệm của nó là một nửa mặt phẳng trên $Oxy$.',
    keyFormulas: [
      {
        title: 'Dạng tổng quát',
        content: '$$ax + by + c \\le 0 \\quad (a^2 + b^2 \\ne 0)$$',
      },
      {
        title: 'Đường thẳng bờ',
        content:
          'Đường thẳng $d: ax + by = c$ chia mặt phẳng thành hai nửa mặt phẳng. Nửa mặt phẳng được giữ lại là miền nghiệm.',
      },
    ],
    methods: [
      'Bước 1: Vẽ đường thẳng bờ $d: ax + by = c$ (vẽ **nét liền** nếu có dấu $\\le, \\ge$; vẽ **nét đứt** nếu dấu $<, >$).',
      'Bước 2: Chọn một điểm thử $M_0(x_0; y_0) \\notin d$ (thường chọn gốc $O(0; 0)$ nếu $c \\ne 0$).',
      'Bước 3: Thay $(x_0; y_0)$ vào bất phương trình: nếu đúng thì miền nghiệm là nửa mặt phẳng chứa $M_0$, ngược lại gạch bỏ nửa mặt phẳng chứa $M_0$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Kiểm tra điểm thuộc miền nghiệm',
        problem:
          'Trong các điểm $M(1; 2)$ và $N(3; 0)$, điểm nào thuộc miền nghiệm của bất phương trình $2x - y > 3$?',
        solution:
          'Thay $M(1; 2)$ vào vế trái: $2(1) - 2 = 0 \\not> 3$ nên $M$ không thuộc miền nghiệm. Thay $N(3; 0)$ vào vế trái: $2(3) - 0 = 6 > 3$ (đúng) nên $N(3; 0)$ thuộc miền nghiệm.',
      },
      {
        title: 'Ví dụ 2: Lập BPT cho bài toán thực tế',
        problem:
          'Một người có $500\\,000$ đồng mua $x$ kg táo ($45\\,000$ đ/kg) và $y$ kg cam ($30\\,000$ đ/kg). Viết bất phương trình ràng buộc số tiền.',
        solution:
          'Tổng số tiền là $45\\,000x + 30\\,000y \\le 500\\,000$. Rút gọn hai vế cho $5\\,000$ ta được $9x + 6y \\le 100$ (hoặc chia tiếp cho $15\\,000$: $3x + 2y \\le \\frac{100}{3}$), với $x \\ge 0, y \\ge 0$.',
      },
    ],
  },
  {
    id: 'bai4',
    chapterId: 'ch2',
    chapterTitle: 'Chương II: Bất phương trình và Hệ BPT bậc nhất hai ẩn',
    semester: 1,
    lessonNumber: 4,
    title: 'Hệ bất phương trình bậc nhất hai ẩn',
    summary:
      'Miền nghiệm của hệ bất phương trình là giao các miền nghiệm của từng bất phương trình trong hệ (thường là một miền đa giác). Từ các đỉnh đa giác ta tìm giá trị lớn nhất, nhỏ nhất của biểu thức $F(x; y) = ax + by$.',
    keyFormulas: [
      {
        title: 'Miền nghiệm của hệ BPT',
        content:
          'Cặp $(x_0; y_0)$ là nghiệm của hệ nếu nó đồng thời thỏa mãn **tất cả** các bất phương trình trong hệ (giao các nửa mặt phẳng).',
      },
      {
        title: 'Bài toán tối ưu tuyến tính',
        content:
          'Giá trị lớn nhất và nhỏ nhất của $F(x; y) = ax + by$ trên miền đa giác lồi $S$ (nếu tồn tại) đạt được tại **một trong các đỉnh** của đa giác $S$.',
      },
    ],
    methods: [
      'Bước 1: Biểu diễn miền nghiệm của từng BPT trên cùng mặt phẳng tọa độ $Oxy$ để xác định miền đa giác chung.',
      'Bước 2: Giải các hệ phương trình giao điểm của các đường thẳng bờ để tìm tọa độ các đỉnh đa giác.',
      'Bước 3: Thay lần lượt tọa độ từng đỉnh vào hàm mục tiêu $F(x; y)$ và so sánh để kết luận GTLN / GTNN.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tìm giá trị lớn nhất của biểu thức',
        problem:
          'Tìm giá trị lớn nhất của $F(x; y) = 3x + 2y$ với $(x; y)$ thỏa mãn $x \\ge 0, y \\ge 0, x + y \\le 4$.',
        solution:
          'Miền nghiệm là tam giác $OAB$ với $O(0; 0)$, $A(4; 0)$, $B(0; 4)$. Tính giá trị: $F(0; 0) = 0$; $F(4; 0) = 12$; $F(0; 4) = 8$. Vậy $\\max F = 12$ tại $(4; 0)$.',
      },
      {
        title: 'Ví dụ 2: Kiểm tra nghiệm của hệ BPT',
        problem:
          'Cặp số $(x; y) = (2; 1)$ có là nghiệm của hệ $\\begin{cases} x + 2y \\le 5 \\\\ 3x - y > 4 \\end{cases}$ không?',
        solution:
          'Thay $x = 2, y = 1$: BPT (1) cho $2 + 2(1) = 4 \\le 5$ (đúng); BPT (2) cho $3(2) - 1 = 5 > 4$ (đúng). Vậy $(2; 1)$ là một nghiệm của hệ.',
      },
    ],
  },

  // ================= CHƯƠNG III: HỆ THỨC LƯỢNG TRONG TAM GIÁC (HK1) =================
  {
    id: 'bai5',
    chapterId: 'ch3',
    chapterTitle: 'Chương III: Hệ thức lượng trong tam giác',
    semester: 1,
    lessonNumber: 5,
    title: 'Giá trị lượng giác của một góc từ 0° đến 180°',
    summary:
      'Mở rộng $\\sin\\alpha, \\cos\\alpha, \\tan\\alpha, \\cot\\alpha$ trên nửa đường tròn đơn vị từ $0^\\circ$ đến $180^\\circ$, nắm vững dấu của góc tù và quan hệ giữa hai góc bù nhau.',
    keyFormulas: [
      {
        title: 'Hai góc bù nhau ($\\alpha$ và $180^\\circ - \\alpha$)',
        content:
          '$$\\sin(180^\\circ - \\alpha) = \\sin\\alpha, \\qquad \\cos(180^\\circ - \\alpha) = -\\cos\\alpha$$',
      },
      {
        title: 'Hệ thức cơ bản',
        content:
          '$$\\sin^2\\alpha + \\cos^2\\alpha = 1, \\quad \\tan\\alpha \\cdot \\cot\\alpha = 1, \\quad 1 + \\tan^2\\alpha = \\dfrac{1}{\\cos^2\\alpha}$$',
      },
      {
        title: 'Dấu góc tù ($90^\\circ < \\alpha < 180^\\circ$)',
        content: '$\\sin\\alpha > 0$, còn $\\cos\\alpha < 0$, $\\tan\\alpha < 0$, $\\cot\\alpha < 0$.',
      },
    ],
    methods: [
      'Khi biết $\\sin\\alpha$, tìm $\\cos\\alpha = \\pm \\sqrt{1 - \\sin^2\\alpha}$: lấy dấu $+$ nếu $0^\\circ < \\alpha < 90^\\circ$, lấy dấu $-$ nếu $90^\\circ < \\alpha < 180^\\circ$.',
      'Khi biết $\\tan\\alpha = k$, chia cả tử và mẫu của biểu thức bậc nhất/bậc hai theo $\\sin\\alpha, \\cos\\alpha$ cho $\\cos\\alpha$ (hoặc $\\cos^2\\alpha$).',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tính các giá trị lượng giác còn lại',
        problem: 'Cho $\\sin\\alpha = \\dfrac{3}{5}$ với $90^\\circ < \\alpha < 180^\\circ$. Tính $\\cos\\alpha$ và $\\tan\\alpha$.',
        solution:
          'Vì $\\alpha$ là góc tù nên $\\cos\\alpha < 0$. Ta có $\\cos\\alpha = -\\sqrt{1 - \\left(\\dfrac{3}{5}\\right)^2} = -\\dfrac{4}{5}$, suy ra $\\tan\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha} = -\\dfrac{3}{4}$.',
      },
      {
        title: 'Ví dụ 2: Tính giá trị biểu thức góc bù nhau',
        problem: 'Tính giá trị $A = \\cos 30^\\circ + \\cos 150^\\circ + \\sin 120^\\circ$.',
        solution:
          'Vì $150^\\circ = 180^\\circ - 30^\\circ$ nên $\\cos 150^\\circ = -\\cos 30^\\circ$. Do đó $A = \\cos 30^\\circ - \\cos 30^\\circ + \\sin 60^\\circ = \\dfrac{\\sqrt{3}}{2}$.',
      },
    ],
  },
  {
    id: 'bai6',
    chapterId: 'ch3',
    chapterTitle: 'Chương III: Hệ thức lượng trong tam giác',
    semester: 1,
    lessonNumber: 6,
    title: 'Hệ thức lượng trong tam giác',
    summary:
      'Giải tam giác bất kì và bài toán đo đạc thực tế bằng định lí Côsin, định lí Sin, 5 công thức diện tích tam giác và công thức bán kính đường tròn ngoại tiếp $R$, nội tiếp $r$.',
    keyFormulas: [
      {
        title: 'Định lí Côsin',
        content: '$$a^2 = b^2 + c^2 - 2bc\\cos A \\implies \\cos A = \\dfrac{b^2 + c^2 - a^2}{2bc}$$',
      },
      {
        title: 'Định lí Sin',
        content: '$$\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B} = \\dfrac{c}{\\sin C} = 2R$$',
      },
      {
        title: 'Diện tích tam giác ($p = \\frac{a+b+c}{2}$)',
        content:
          '$$S = \\dfrac{1}{2}bc\\sin A = \\dfrac{abc}{4R} = p \\cdot r = \\sqrt{p(p - a)(p - b)(p - c)}$$',
      },
    ],
    methods: [
      'Biết **2 cạnh và góc xen giữa** hoặc **3 cạnh**: dùng **Định lí Côsin** để tìm cạnh/góc còn lại.',
      'Biết **1 cạnh và 2 góc** (hoặc tìm $R$): dùng **Định lí Sin**.',
      'Biết 3 cạnh muốn tìm diện tích, đường cao $h_a = \\frac{2S}{a}$, bán kính $r = \\frac{S}{p}$ hay $R = \\frac{abc}{4S}$: tính $S$ trước bằng **công thức Hê-rông**.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Áp dụng định lí Côsin',
        problem: 'Cho $\\triangle ABC$ có $AB = 5$, $AC = 8$, $\\widehat{A} = 60^\\circ$. Tính độ dài cạnh $BC$ và diện tích $S$.',
        solution:
          '$BC^2 = 5^2 + 8^2 - 2\\cdot 5 \\cdot 8 \\cdot \\cos 60^\\circ = 25 + 64 - 40 = 49 \\Rightarrow BC = 7$. Diện tích $S = \\dfrac{1}{2}\\cdot 5 \\cdot 8 \\cdot \\sin 60^\\circ = 10\\sqrt{3}$.',
      },
      {
        title: 'Ví dụ 2: Công thức Hê-rông và bán kính nội tiếp',
        problem: 'Cho tam giác có ba cạnh $a = 13, b = 14, c = 15$. Tính diện tích $S$ và bán kính $r$.',
        solution:
          'Nửa chu vi $p = \\dfrac{13 + 14 + 15}{2} = 21$. $S = \\sqrt{21(21 - 13)(21 - 14)(21 - 15)} = \\sqrt{21 \\cdot 8 \\cdot 7 \\cdot 6} = 84$. Suy ra $r = \\dfrac{S}{p} = \\dfrac{84}{21} = 4$.',
      },
    ],
  },

  // ================= CHƯƠNG IV: VECTƠ (HK1) =================
  {
    id: 'bai7',
    chapterId: 'ch4',
    chapterTitle: 'Chương IV: Vectơ',
    semester: 1,
    lessonNumber: 7,
    title: 'Các khái niệm mở đầu',
    summary:
      'Vectơ là một đoạn thẳng có hướng. Cần phân biệt rõ giá của vectơ, hai vectơ cùng phương, cùng hướng, ngược hướng, hai vectơ bằng nhau và vectơ-không.',
    keyFormulas: [
      {
        title: 'Vectơ cùng phương',
        content: 'Hai vectơ $\\vec{a}, \\vec{b}$ cùng phương khi giá của chúng song song hoặc trùng nhau.',
      },
      {
        title: 'Hai vectơ bằng nhau',
        content: '$\\vec{a} = \\vec{b} \\iff$ chúng **cùng hướng** và **cùng độ dài** ($|\\vec{a}| = |\\vec{b}|$).',
      },
    ],
    methods: [
      'Với $n$ điểm phân biệt ($n \\ge 2$), số vectơ khác $\\vec{0}$ có điểm đầu và cuối lấy từ $n$ điểm đó là $n(n - 1)$.',
      'Vectơ-không $\\vec{0}$ cùng phương và cùng hướng với mọi vectơ, có độ dài bằng $0$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Đếm số vectơ tạo thành',
        problem: 'Cho $4$ điểm phân biệt $A, B, C, D$. Có bao nhiêu vectơ khác $\\vec{0}$ có điểm đầu và điểm cuối thuộc tập điểm đó?',
        solution: 'Mỗi cặp $2$ điểm phân biệt sắp thứ tự tạo thành $1$ vectơ khác $\\vec{0}$. Số vectơ là $4 \\times 3 = 12$ vectơ.',
      },
      {
        title: 'Ví dụ 2: Nhận biết vectơ bằng nhau trong hình bình hành',
        problem: 'Cho hình bình hành $ABCD$ tâm $O$. Hãy chỉ ra các vectơ bằng $\\overrightarrow{AB}$ và các vectơ bằng $\\overrightarrow{OA}$.',
        solution:
          'Vì $AB \\parallel DC$ và $AB = DC$ cùng chiều từ trái sang phải nên $\\overrightarrow{AB} = \\overrightarrow{DC}$. Vì $O$ là trung điểm $AC$ nên $\\overrightarrow{OA} = \\overrightarrow{CO}$.',
      },
    ],
  },
  {
    id: 'bai8',
    chapterId: 'ch4',
    chapterTitle: 'Chương IV: Vectơ',
    semester: 1,
    lessonNumber: 8,
    title: 'Tổng và hiệu của hai vectơ',
    summary:
      'Làm chủ 3 quy tắc xương sống của hình học vectơ: quy tắc ba điểm, quy tắc hình bình hành và quy tắc hiệu, cùng tính chất vectơ đối.',
    keyFormulas: [
      {
        title: 'Quy tắc ba điểm (cộng nối đuôi)',
        content: '$$\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC}$$',
      },
      {
        title: 'Quy tắc hình bình hành',
        content: 'Nếu $ABCD$ là hình bình hành thì $$\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$$',
      },
      {
        title: 'Quy tắc hiệu (chung điểm đầu)',
        content: '$$\\overrightarrow{OB} - \\overrightarrow{OA} = \\overrightarrow{AB}$$',
      },
    ],
    methods: [
      'Rút gọn tổng nhiều vectơ: sắp xếp lại theo cặp nối đuôi $\\overrightarrow{XY} + \\overrightarrow{YZ} = \\overrightarrow{XZ}$.',
      'Độ dài tổng/hiệu hai vectơ **không** bằng tổng/hiệu hai độ dài (trừ khi cùng hướng/ngược hướng): phải quy về một vectơ đơn rồi mới tính độ dài.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Rút gọn biểu thức vectơ',
        problem: 'Rút gọn biểu thức $\\vec{u} = \\overrightarrow{AB} - \\overrightarrow{AC} + \\overrightarrow{BD} - \\overrightarrow{CD}$.',
        solution:
          'Áp dụng quy tắc hiệu: $\\overrightarrow{AB} - \\overrightarrow{AC} = \\overrightarrow{CB}$. Còn $\\overrightarrow{BD} - \\overrightarrow{CD} = \\overrightarrow{BD} + \\overrightarrow{DC} = \\overrightarrow{BC}$. Suy ra $\\vec{u} = \\overrightarrow{CB} + \\overrightarrow{BC} = \\vec{0}$.',
      },
      {
        title: 'Ví dụ 2: Tính độ dài tổng hai vectơ trong hình vuông',
        problem: 'Cho hình vuông $ABCD$ cạnh $a$. Tính $|\\overrightarrow{AB} + \\overrightarrow{AD}|$.',
        solution:
          'Theo quy tắc hình bình hành, $\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$. Độ dài đường chéo hình vuông là $AC = a\\sqrt{2}$, nên $|\\overrightarrow{AB} + \\overrightarrow{AD}| = a\\sqrt{2}$.',
      },
    ],
  },
  {
    id: 'bai9',
    chapterId: 'ch4',
    chapterTitle: 'Chương IV: Vectơ',
    semester: 1,
    lessonNumber: 9,
    title: 'Tích của một vectơ với một số',
    summary:
      'Phép nhân số thực $k$ với vectơ $\\vec{a}$ tạo ra vectơ $k\\vec{a}$ cùng phương với $\\vec{a}$, giúp biểu diễn điều kiện thẳng hàng, trung điểm và trọng tâm tam giác.',
    keyFormulas: [
      {
        title: 'Tính chất trung điểm $I$ của $AB$',
        content: '$$\\overrightarrow{IA} + \\overrightarrow{IB} = \\vec{0} \\iff \\overrightarrow{MA} + \\overrightarrow{MB} = 2\\overrightarrow{MI} \\; (\\forall M)$$',
      },
      {
        title: 'Tính chất trọng tâm $G$ của $\\triangle ABC$',
        content: '$$\\overrightarrow{GA} + \\overrightarrow{GB} + \\overrightarrow{GC} = \\vec{0} \\iff \\overrightarrow{MA} + \\overrightarrow{MB} + \\overrightarrow{MC} = 3\\overrightarrow{MG}$$',
      },
      {
        title: 'Điều kiện 3 điểm thẳng hàng',
        content: '$A, B, C$ thẳng hàng $\\iff \\exists k \\in \\mathbb{R}$ sao cho $\\overrightarrow{AB} = k\\overrightarrow{AC}$.',
      },
    ],
    methods: [
      'Để phân tích một vectơ $\\overrightarrow{AM}$ theo hai vectơ $\\overrightarrow{AB}, \\overrightarrow{AC}$: chèn điểm vào $\\overrightarrow{AM}$ và thay giả thiết trung điểm/trọng tâm/tỉ số chia đoạn.',
      'Để tìm tập hợp điểm thỏa mãn $|\\overrightarrow{MA} + \\overrightarrow{MB}| = |\\overrightarrow{MC}|$: rút gọn tổng vectơ vế trái thành $2\\overrightarrow{MI}$ (với $I$ là trung điểm $AB$).',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Biểu diễn vectơ theo trọng tâm',
        problem: 'Cho $\\triangle ABC$ có $G$ là trọng tâm và $M$ là trung điểm $BC$. Biểu diễn $\\overrightarrow{AG}$ theo $\\overrightarrow{AB}$ và $\\overrightarrow{AC}$.',
        solution:
          'Ta có $\\overrightarrow{AB} + \\overrightarrow{AC} = 2\\overrightarrow{AM}$ và $\\overrightarrow{AG} = \\dfrac{2}{3}\\overrightarrow{AM}$. Do đó $\\overrightarrow{AG} = \\dfrac{1}{3}(\\overrightarrow{AB} + \\overrightarrow{AC})$.',
      },
      {
        title: 'Ví dụ 2: Kiểm tra độ dài tích số với vectơ',
        problem: 'Cho đoạn thẳng $AB = 6$. Tính độ dài của vectơ $\\vec{v} = -\\dfrac{2}{3}\\overrightarrow{AB}$.',
        solution:
          'Ta có $|k\\vec{a}| = |k|\\cdot|\\vec{a}|$. Vậy $|\\vec{v}| = \\left|-\\dfrac{2}{3}\\right|\\cdot AB = \\dfrac{2}{3}\\cdot 6 = 4$.',
      },
    ],
  },
  {
    id: 'bai10',
    chapterId: 'ch4',
    chapterTitle: 'Chương IV: Vectơ',
    semester: 1,
    lessonNumber: 10,
    title: 'Vectơ trong mặt phẳng tọa độ',
    summary:
      'Gắn tọa độ cho điểm và vectơ trên hệ trục $Oxy$ giúp chuyển toàn bộ các bài toán hình học (tính độ dài, tìm trung điểm, trọng tâm, hình bình hành, chứng minh thẳng hàng) thành phép tính đại số.',
    keyFormulas: [
      {
        title: 'Tọa độ vectơ & Độ dài',
        content:
          'Với $A(x_A; y_A), B(x_B; y_B)$: $$\\overrightarrow{AB} = (x_B - x_A;\\; y_B - y_A), \\quad AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$$',
      },
      {
        title: 'Trung điểm & Trọng tâm',
        content:
          'Trung điểm $I$ của $AB$: $I\\left(\\dfrac{x_A + x_B}{2}; \\dfrac{y_A + y_B}{2}\\right)$. Trọng tâm $G$ của $\\triangle ABC$: $G\\left(\\dfrac{x_A + x_B + x_C}{3}; \\dfrac{y_A + y_B + y_C}{3}\\right)$.',
      },
      {
        title: 'Điều kiện cùng phương',
        content: '$\\vec{u} = (u_1; u_2)$ và $\\vec{v} = (v_1; v_2)$ cùng phương $\\iff u_1 v_2 - u_2 v_1 = 0$.',
      },
    ],
    methods: [
      'Tìm đỉnh $D$ để $ABCD$ là hình bình hành: dùng đẳng thức $\\overrightarrow{AB} = \\overrightarrow{DC} \\iff D = A + C - B$.',
      'Khi kiểm tra 3 điểm $A, B, C$ thẳng hàng: tính $\\overrightarrow{AB} = (a_1; a_2)$ và $\\overrightarrow{AC} = (b_1; b_2)$ rồi kiểm tra $a_1 b_2 - a_2 b_1 = 0$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tìm đỉnh thứ tư của hình bình hành',
        problem: 'Cho $A(1; 2), B(3; -1), C(4; 5)$. Tìm tọa độ điểm $D$ sao cho $ABCD$ là hình bình hành.',
        solution:
          'Ta có $\\overrightarrow{AB} = (2; -3)$ và $\\overrightarrow{DC} = (4 - x_D; 5 - y_D)$. Để $ABCD$ là hình bình hành thì $\\overrightarrow{AB} = \\overrightarrow{DC} \\Leftrightarrow \\begin{cases} 4 - x_D = 2 \\\\ 5 - y_D = -3 \\end{cases} \\Leftrightarrow D(2; 8)$.',
      },
      {
        title: 'Ví dụ 2: Tìm tham số để 3 điểm thẳng hàng',
        problem: 'Tìm $m$ để $A(1; 2), B(3; 6), C(4; m)$ thẳng hàng.',
        solution:
          '$\\overrightarrow{AB} = (2; 4)$ và $\\overrightarrow{AC} = (3; m - 2)$. Ba điểm thẳng hàng khi $2(m - 2) - 4\\cdot 3 = 0 \\Leftrightarrow 2m - 16 = 0 \\Leftrightarrow m = 8$.',
      },
    ],
  },
  {
    id: 'bai11',
    chapterId: 'ch4',
    chapterTitle: 'Chương IV: Vectơ',
    semester: 1,
    lessonNumber: 11,
    title: 'Tích vô hướng của hai vectơ',
    summary:
      'Tích vô hướng là một **số thực** (không phải vectơ!), dùng để tính góc giữa hai vectơ, kiểm tra tính vuông góc và tính độ dài đoạn thẳng.',
    keyFormulas: [
      {
        title: 'Định nghĩa & Công thức tọa độ',
        content:
          '$$\\vec{a}\\cdot\\vec{b} = |\\vec{a}|\\cdot|\\vec{b}|\\cdot\\cos(\\vec{a}, \\vec{b}) = a_1 b_1 + a_2 b_2$$',
      },
      {
        title: 'Điều kiện vuông góc & Góc',
        content:
          '$$\\vec{a} \\perp \\vec{b} \\iff \\vec{a}\\cdot\\vec{b} = 0 \\iff a_1 b_1 + a_2 b_2 = 0$$ $$\\cos(\\vec{a}, \\vec{b}) = \\dfrac{a_1 b_1 + a_2 b_2}{\\sqrt{a_1^2 + a_2^2}\\cdot\\sqrt{b_1^2 + b_2^2}}$$',
      },
    ],
    methods: [
      'Cẩn thận xác định **góc giữa hai vectơ** $\\overrightarrow{AB}$ và $\\overrightarrow{BC}$: phải đưa về **chung gốc** ($\\overrightarrow{BA}$ và $\\overrightarrow{BC}$ ngược hướng với $\\overrightarrow{AB}$), nên $(\\overrightarrow{AB}, \\overrightarrow{BC}) = 180^\\circ - \\widehat{B}$.',
      'Tìm hình chiếu vuông góc hoặc trực tâm $H$ của tam giác trên $Oxy$: giải hệ $\\overrightarrow{AH}\\cdot\\overrightarrow{BC} = 0$ và $\\overrightarrow{BH}\\cdot\\overrightarrow{AC} = 0$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tích vô hướng trong tam giác đều',
        problem: 'Cho tam giác đều $ABC$ cạnh $a$. Tính $\\overrightarrow{AB}\\cdot\\overrightarrow{AC}$ và $\\overrightarrow{AB}\\cdot\\overrightarrow{BC}$.',
        solution:
          '$\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = a\\cdot a\\cdot\\cos 60^\\circ = \\dfrac{a^2}{2}$. Với $\\overrightarrow{AB}$ và $\\overrightarrow{BC}$: góc giữa chúng bằng $180^\\circ - 60^\\circ = 120^\\circ$, nên $\\overrightarrow{AB}\\cdot\\overrightarrow{BC} = a\\cdot a\\cdot\\cos 120^\\circ = -\\dfrac{a^2}{2}$.',
      },
      {
        title: 'Ví dụ 2: Tìm điều kiện vuông góc theo tọa độ',
        problem: 'Cho $\\vec{u} = (3; -2)$ và $\\vec{v} = (m + 1; 6)$. Tìm $m$ để $\\vec{u} \\perp \\vec{v}$.',
        solution:
          '$\\vec{u} \\perp \\vec{v} \\iff 3(m + 1) + (-2)\\cdot 6 = 0 \\iff 3m + 3 - 12 = 0 \\iff 3m = 9 \\iff m = 3$.',
      },
    ],
  },

  // ================= CHƯƠNG V: THỐNG KÊ MẪU SỐ LIỆU KHÔNG GHÉP NHÓM (HK1) =================
  {
    id: 'bai12',
    chapterId: 'ch5',
    chapterTitle: 'Chương V: Các số đặc trưng của mẫu số liệu không ghép nhóm',
    semester: 1,
    lessonNumber: 12,
    title: 'Số gần đúng và sai số',
    summary:
      'Hiểu ý nghĩa độ chính xác $d$ khi biểu diễn số gần đúng $\\bar{a} = a \\pm d$, biết tính sai số tuyệt đối, sai số tương đối và quy tắc quy tròn số theo độ chính xác cho trước.',
    keyFormulas: [
      {
        title: 'Sai số tuyệt đối & Độ chính xác',
        content: '$\\Delta_a = |\\bar{a} - a| \\le d$ (viết $\\bar{a} = a \\pm d$).',
      },
      {
        title: 'Sai số tương đối',
        content: '$\\delta_a = \\dfrac{\\Delta_a}{|a|} \\le \\dfrac{d}{|a|}$.',
      },
      {
        title: 'Quy tắc quy tròn với độ chính xác $d$',
        content:
          'Xác định hàng lớn nhất của $d$, sau đó quy tròn $a$ đến **hàng cao hơn một bậc** ngay bên trái hàng đó.',
      },
    ],
    methods: [
      'Ví dụ $d = 0{,}04$: hàng lớn nhất của $d$ là hàng phần trăm ($10^{-2}$) $\\Rightarrow$ quy tròn $a$ đến hàng **phần chục** ($10^{-1}$).',
      'Ví dụ $d = 300$: hàng lớn nhất của $d$ là hàng trăm $\\Rightarrow$ quy tròn $a$ đến hàng **nghìn**.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Quy tròn số theo độ chính xác',
        problem: 'Cho số gần đúng $a = 23\\,478$ với độ chính xác $d = 300$. Hãy viết số quy tròn của $a$.',
        solution:
          'Hàng lớn nhất của $d = 300$ là hàng trăm, nên ta quy tròn $a$ đến hàng nghìn. Chữ số hàng trăm là $4 < 5$ nên số quy tròn là $23\\,000$.',
      },
      {
        title: 'Ví dụ 2: Quy tròn số thập phân',
        problem: 'Cho $\\bar{a} = 3{,}14159 \\pm 0{,}002$. Tìm số quy tròn của $a = 3{,}14159$.',
        solution:
          'Hàng lớn nhất của $d = 0{,}002$ là hàng phần nghìn, nên quy tròn đến hàng phần trăm: $3{,}14$.',
      },
    ],
  },
  {
    id: 'bai13',
    chapterId: 'ch5',
    chapterTitle: 'Chương V: Các số đặc trưng của mẫu số liệu không ghép nhóm',
    semester: 1,
    lessonNumber: 13,
    title: 'Các số đặc trưng đo xu thế trung tâm',
    summary:
      'Gồm 4 số đặc trưng đại diện cho mức độ trung tâm của mẫu số liệu: Số trung bình ($\\bar{x}$), Trung vị ($M_e$), Tứ phân vị ($Q_1, Q_2, Q_3$) và Mốt ($M_o$).',
    keyFormulas: [
      {
        title: 'Số trung bình cộng',
        content: '$$\\bar{x} = \\dfrac{x_1 + x_2 + \\dots + x_n}{n}$$',
      },
      {
        title: 'Trung vị $M_e$ ($Q_2$) sau khi sắp xếp tăng dần',
        content:
          'Nếu $n = 2k + 1$ (lẻ): $M_e = x_{k+1}$. Nếu $n = 2k$ (chẵn): $M_e = \\dfrac{x_k + x_{k+1}}{2}$.',
      },
      {
        title: 'Tứ phân vị $Q_1, Q_2, Q_3$',
        content:
          '$Q_2 = M_e$. $Q_1$ là trung vị của nửa số liệu bên trái $Q_2$ (không gồm $Q_2$ nếu $n$ lẻ); $Q_3$ là trung vị của nửa bên phải $Q_2$.',
      },
    ],
    methods: [
      'Luôn **sắp xếp dãy số liệu theo thứ tự không giảm** trước khi tìm Trung vị $M_e$ và Tứ phân vị $Q_1, Q_2, Q_3$.',
      'Khi mẫu số liệu có các giá trị bất thường (quá lớn hoặc quá nhỏ), **Trung vị** đại diện tốt hơn Số trung bình.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tìm trung vị và tứ phân vị',
        problem: 'Tìm $Q_1, Q_2, Q_3$ của mẫu số liệu: $2; 8; 4; 10; 6; 12; 14$.',
        solution:
          'Sắp xếp tăng dần ($n = 7$): $2; 4; 6; 8; 10; 12; 14$. Giá trị chính giữa là $Q_2 = 8$. Nửa trái gồm $(2; 4; 6) \\Rightarrow Q_1 = 4$. Nửa phải gồm $(10; 12; 14) \\Rightarrow Q_3 = 12$.',
      },
      {
        title: 'Ví dụ 2: Tìm mốt và số trung bình',
        problem: 'Điểm kiểm tra của 6 bạn là: $7; 8; 8; 9; 7; 8$. Tìm số trung bình và mốt.',
        solution:
          'Số trung bình $\\bar{x} = \\dfrac{7 + 8 + 8 + 9 + 7 + 8}{6} = \\dfrac{47}{6} \\approx 7{,}83$. Giá trị xuất hiện nhiều nhất (3 lần) là $8$, nên mốt $M_o = 8$.',
      },
    ],
  },
  {
    id: 'bai14',
    chapterId: 'ch5',
    chapterTitle: 'Chương V: Các số đặc trưng của mẫu số liệu không ghép nhóm',
    semester: 1,
    lessonNumber: 14,
    title: 'Các số đặc trưng đo độ phân tán',
    summary:
      'Đo mức độ phân tán (đồng đều hay biến động) của dữ liệu thông qua Khoảng biến thiên $R$, Khoảng tứ phân vị $\\Delta_Q$, Phương sai $s^2$ và Độ lệch chuẩn $s$.',
    keyFormulas: [
      {
        title: 'Khoảng biến thiên & Khoảng tứ phân vị',
        content: '$$R = x_{\\max} - x_{\\min}, \\qquad \\Delta_Q = Q_3 - Q_1$$',
      },
      {
        title: 'Phương sai & Độ lệch chuẩn',
        content:
          '$$s^2 = \\dfrac{1}{n}\\sum_{i=1}^{n}(x_i - \\bar{x})^2 = \\left(\\dfrac{1}{n}\\sum_{i=1}^{n}x_i^2\\right) - \\bar{x}^2, \\qquad s = \\sqrt{s^2}$$',
      },
      {
        title: 'Phát hiện giá trị bất thường (ngoại lệ)',
        content: 'Giá trị $x$ là bất thường nếu $x < Q_1 - 1{,}5\\Delta_Q$ hoặc $x > Q_3 + 1{,}5\\Delta_Q$.',
      },
    ],
    methods: [
      'Phương sai hoặc độ lệch chuẩn càng **nhỏ** thì mẫu số liệu càng **đồng đều / ổn định**.',
      'Khoảng tứ phân vị $\\Delta_Q$ không bị ảnh hưởng bởi các giá trị ngoại lệ, trong khi $R$ và $s$ có bị ảnh hưởng.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tính phương sai và độ lệch chuẩn',
        problem: 'Tính phương sai $s^2$ và độ lệch chuẩn $s$ của mẫu: $4; 6; 8; 10; 12$.',
        solution:
          'Số trung bình $\\bar{x} = 8$. Ta có $s^2 = \\dfrac{(-4)^2 + (-2)^2 + 0^2 + 2^2 + 4^2}{5} = \\dfrac{40}{5} = 8$. Độ lệch chuẩn $s = \\sqrt{8} = 2\\sqrt{2} \\approx 2{,}83$.',
      },
      {
        title: 'Ví dụ 2: Kiểm tra giá trị bất thường',
        problem: 'Một mẫu số liệu có $Q_1 = 20$ và $Q_3 = 30$. Giá trị $x = 50$ có phải giá trị bất thường không?',
        solution:
          '$\\Delta_Q = Q_3 - Q_1 = 10$. Ngưỡng trên là $Q_3 + 1{,}5\\Delta_Q = 30 + 15 = 45$. Vì $50 > 45$ nên $50$ là giá trị bất thường.',
      },
    ],
  },

  // ================= CHƯƠNG VI: HÀM SỐ, ĐỒ THỊ VÀ ỨNG DỤNG (HK2) =================
  {
    id: 'bai15',
    chapterId: 'ch6',
    chapterTitle: 'Chương VI: Hàm số, đồ thị và ứng dụng',
    semester: 2,
    lessonNumber: 15,
    title: 'Hàm số',
    summary:
      'Ôn tập khái niệm hàm số, cách tìm tập xác định của hàm phân thức và căn thức, nhận biết hàm số đồng biến, nghịch biến trên một khoảng.',
    keyFormulas: [
      {
        title: 'Điều kiện xác định thường gặp',
        content:
          '$\\dfrac{A(x)}{B(x)}$ xác định khi $B(x) \\ne 0$; $\\sqrt{A(x)}$ xác định khi $A(x) \\ge 0$; $\\dfrac{1}{\\sqrt{A(x)}}$ xác định khi $A(x) > 0$.',
      },
      {
        title: 'Tính đồng biến, nghịch biến trên $(a; b)$',
        content:
          'Với $\\forall x_1 < x_2$: nếu $f(x_1) < f(x_2)$ thì hàm **đồng biến**; nếu $f(x_1) > f(x_2)$ thì hàm **nghịch biến**.',
      },
    ],
    methods: [
      'Khi tìm tập xác định gồm nhiều biểu thức, lập **hệ điều kiện** cho tất cả mẫu thức và biểu thức dưới dấu căn bậc chẵn rồi lấy giao các tập nghiệm.',
      'Nhìn đồ thị từ trái sang phải: đồ thị đi lên $\\rightarrow$ đồng biến; đồ thị đi xuống $\\rightarrow$ nghịch biến.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tìm tập xác định hàm chứa căn và mẫu',
        problem: 'Tìm tập xác định của hàm số $y = \\dfrac{\\sqrt{x + 2}}{x - 1}$.',
        solution:
          'Điều kiện: $\\begin{cases} x + 2 \\ge 0 \\\\ x - 1 \\ne 0 \\end{cases} \\Leftrightarrow \\begin{cases} x \\ge -2 \\\\ x \\ne 1 \\end{cases}$. Tập xác định $D = [-2; +\\infty) \\setminus \\{1\\}$.',
      },
      {
        title: 'Ví dụ 2: Xét sự biến thiên hàm số',
        problem: 'Xét sự đồng biến, nghịch biến của $y = -3x + 5$ trên $\\mathbb{R}$.',
        solution:
          'Đây là hàm bậc nhất có hệ số $a = -3 < 0$, nên hàm số nghịch biến trên $\\mathbb{R}$.',
      },
    ],
  },
  {
    id: 'bai16',
    chapterId: 'ch6',
    chapterTitle: 'Chương VI: Hàm số, đồ thị và ứng dụng',
    semester: 2,
    lessonNumber: 16,
    title: 'Hàm số bậc hai',
    summary:
      'Nghiên cứu đồ thị Parabol $(P): y = ax^2 + bx + c$ ($a \\ne 0$): tọa độ đỉnh, trục đối xứng, bảng biến thiên và bài toán xác định parabol.',
    keyFormulas: [
      {
        title: 'Đỉnh và Trục đối xứng',
        content: '$$I\\left(-\\dfrac{b}{2a};\\; -\\dfrac{\\Delta}{4a}\\right), \\qquad \\text{Trục đối xứng } x = -\\dfrac{b}{2a}$$',
      },
      {
        title: 'Chiều biến thiên',
        content:
          'Nếu $a > 0$: nghịch biến trên $(-\\infty; -\\frac{b}{2a})$, đồng biến trên $(-\\frac{b}{2a}; +\\infty)$. Nếu $a < 0$: ngược lại.',
      },
    ],
    methods: [
      'Để tìm tung độ đỉnh $y_I$ nhanh nhất: tính $x_I = -\\frac{b}{2a}$ trước rồi thay thẳng vào công thức $y_I = f(x_I)$.',
      'Khi tìm parabol $y = ax^2 + bx + c$ đi qua điểm, đạt đỉnh $I(x_I; y_I)$ hay có trục đối xứng $x = x_0$: chuyển các giả thiết thành hệ phương trình bậc nhất theo $a, b, c$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tìm đỉnh và khoảng biến thiên',
        problem: 'Cho parabol $(P): y = 2x^2 - 8x + 5$. Tìm tọa độ đỉnh $I$ và khoảng đồng biến của hàm số.',
        solution:
          'Hoành độ đỉnh $x_I = -\\dfrac{-8}{2\\cdot 2} = 2 \\Rightarrow y_I = 2(2)^2 - 8(2) + 5 = -3$. Vậy $I(2; -3)$. Vì $a = 2 > 0$, hàm số đồng biến trên $(2; +\\infty)$.',
      },
      {
        title: 'Ví dụ 2: Xác định phương trình parabol',
        problem: 'Tìm $y = x^2 + bx + c$ biết parabol có đỉnh $I(1; -2)$.',
        solution:
          'Ta có $x_I = -\\dfrac{b}{2} = 1 \\Rightarrow b = -2$. Thay $I(1; -2)$: $1 - 2 + c = -2 \\Rightarrow c = -1$. Vậy $y = x^2 - 2x - 1$.',
      },
    ],
  },
  {
    id: 'bai17',
    chapterId: 'ch6',
    chapterTitle: 'Chương VI: Hàm số, đồ thị và ứng dụng',
    semester: 2,
    lessonNumber: 17,
    title: 'Dấu của tam thức bậc hai',
    summary:
      'Định lí về dấu của tam thức bậc hai $f(x) = ax^2 + bx + c$ ($a \\ne 0$) là công cụ then chốt để giải bất phương trình bậc hai và tìm điều kiện tham số $m$.',
    keyFormulas: [
      {
        title: 'Định lí dấu tam thức ($\\Delta = b^2 - 4ac$)',
        content:
          '- $\\Delta < 0$: $f(x)$ luôn **cùng dấu với $a$** với $\\forall x \\in \\mathbb{R}$.\n- $\\Delta = 0$: $f(x)$ cùng dấu với $a$ với $\\forall x \\ne -\\frac{b}{2a}$.\n- $\\Delta > 0$ (hai nghiệm $x_1 < x_2$): **Trong trái, ngoài cùng** ($f(x)$ trái dấu $a$ trong $(x_1; x_2)$, cùng dấu $a$ ngoài đoạn $[x_1; x_2]$).',
      },
      {
        title: 'Điều kiện tam thức luôn dương / luôn âm trên $\\mathbb{R}$',
        content:
          '$$ax^2 + bx + c > 0\\; \\forall x \\in \\mathbb{R} \\iff \\begin{cases} a > 0 \\\\ \\Delta < 0 \\end{cases}$$',
      },
    ],
    methods: [
      'Với bài toán tìm $m$ để $ax^2 + bx + c \\ge 0\\; \\forall x \\in \\mathbb{R}$, nếu hệ số $a$ chứa $m$ thì phải **xét riêng trường hợp $a = 0$** trước khi dùng $\\Delta \\le 0$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Giải bất phương trình bậc hai',
        problem: 'Giải bất phương trình $-x^2 + 5x - 4 \\ge 0$.',
        solution:
          'Tam thức có $a = -1 < 0$ và hai nghiệm $x_1 = 1, x_2 = 4$. Áp dụng "trong trái, ngoài cùng", ta cần $f(x) \\ge 0$ (trái dấu $a$) nên tập nghiệm là $S = [1; 4]$.',
      },
      {
        title: 'Ví dụ 2: Tìm tham số để tam thức luôn dương',
        problem: 'Tìm tất cả giá trị $m$ để $f(x) = x^2 - 2mx + m + 6 > 0$ với mọi $x \\in \\mathbb{R}$.',
        solution:
          'Vì $a = 1 > 0$, yêu cầu bài toán tương đương $\\Delta\' < 0 \\iff m^2 - (m + 6) < 0 \\iff m^2 - m - 6 < 0 \\iff -2 < m < 3$.',
      },
    ],
  },
  {
    id: 'bai18',
    chapterId: 'ch6',
    chapterTitle: 'Chương VI: Hàm số, đồ thị và ứng dụng',
    semester: 2,
    lessonNumber: 18,
    title: 'Phương trình quy về phương trình bậc hai',
    summary:
      'Giải hai dạng phương trình chứa căn thức cơ bản bằng phép biến đổi bình phương hai vế kết hợp điều kiện thử lại nghiệm.',
    keyFormulas: [
      {
        title: 'Dạng 1: $\\sqrt{f(x)} = \\sqrt{g(x)}$',
        content:
          '$$\\sqrt{f(x)} = \\sqrt{g(x)} \\iff \\begin{cases} f(x) \\ge 0 \\text{ (hoặc } g(x) \\ge 0\\text{)} \\\\ f(x) = g(x) \\end{cases}$$',
      },
      {
        title: 'Dạng 2: $\\sqrt{f(x)} = g(x)$',
        content:
          '$$\\sqrt{f(x)} = g(x) \\iff \\begin{cases} g(x) \\ge 0 \\\\ f(x) = [g(x)]^2 \\end{cases}$$',
      },
    ],
    methods: [
      'Có thể bình phương hai vế để tạo phương trình hệ quả $f(x) = g(x)$ (hoặc $f(x) = g^2(x)$), giải nghiệm rồi **thử lại trực tiếp** vào phương trình ban đầu để loại nghiệm ngoại lai.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Giải phương trình dạng $\\sqrt{f(x)} = \\sqrt{g(x)}$',
        problem: 'Giải phương trình $\\sqrt{2x^2 - 3x - 5} = \\sqrt{x^2 - 7}$.',
        solution:
          'Bình phương hai vế: $2x^2 - 3x - 5 = x^2 - 7 \\iff x^2 - 3x + 2 = 0 \\iff x = 1$ hoặc $x = 2$. Thử lại vào $x^2 - 7 \\ge 0$: cả $1^2 - 7 = -6 < 0$ và $2^2 - 7 = -3 < 0$ đều không thỏa mãn. Vậy phương trình **vô nghiệm**.',
      },
      {
        title: 'Ví dụ 2: Giải phương trình dạng $\\sqrt{f(x)} = g(x)$',
        problem: 'Giải phương trình $\\sqrt{x^2 + 2x + 4} = 2 - x$.',
        solution:
          'Điều kiện $2 - x \\ge 0 \\iff x \\le 2$. Bình phương hai vế: $x^2 + 2x + 4 = x^2 - 4x + 4 \\iff 6x = 0 \\iff x = 0$ (thỏa mãn $x \\le 2$). Vậy nghiệm là $x = 0$.',
      },
    ],
  },

  // ================= CHƯƠNG VII: PHƯƠNG PHÁP TỌA ĐỘ TRONG MẶT PHẲNG (HK2) =================
  {
    id: 'bai19',
    chapterId: 'ch7',
    chapterTitle: 'Chương VII: Phương pháp tọa độ trong mặt phẳng',
    semester: 2,
    lessonNumber: 19,
    title: 'Phương trình đường thẳng',
    summary:
      'Lập phương trình tổng quát (qua điểm và vectơ pháp tuyến) và phương trình tham số (qua điểm và vectơ chỉ phương) của đường thẳng trên mặt phẳng $Oxy$.',
    keyFormulas: [
      {
        title: 'Phương trình tổng quát (VTPT $\\vec{n} = (a; b)$)',
        content: '$$a(x - x_0) + b(y - y_0) = 0 \\iff ax + by + c = 0$$',
      },
      {
        title: 'Phương trình tham số (VTCP $\\vec{u} = (u_1; u_2)$)',
        content: '$$\\begin{cases} x = x_0 + u_1 t \\\\ y = y_0 + u_2 t \\end{cases} \\quad (t \\in \\mathbb{R})$$',
      },
      {
        title: 'Chuyển đổi VTPT và VTCP',
        content: 'Nếu $\\vec{u} = (a; b)$ là VTCP thì $\\vec{n} = (-b; a)$ hoặc $(b; -a)$ là VTPT.',
      },
    ],
    methods: [
      'Đường thẳng song song với $\\Delta: ax + by + c = 0$ có cùng VTPT $\\vec{n} = (a; b)$; đường thẳng vuông góc với $\\Delta$ có VTPT $\\vec{n}\' = (-b; a)$.',
      'Phương trình đoạn chắn qua $A(a; 0)$ và $B(0; b)$ ($ab \\ne 0$): $\\dfrac{x}{a} + \\dfrac{y}{b} = 1$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Viết PTTQ đường cao tam giác',
        problem: 'Cho $A(1; 2), B(3; -1), C(0; 4)$. Viết phương trình tổng quát đường cao $AH$ của $\\triangle ABC$.',
        solution:
          'Đường cao $AH$ đi qua $A(1; 2)$ và nhận $\\overrightarrow{BC} = (-3; 5)$ làm VTPT. Phương trình: $-3(x - 1) + 5(y - 2) = 0 \\iff -3x + 5y - 7 = 0$ hay $3x - 5y + 7 = 0$.',
      },
      {
        title: 'Ví dụ 2: Chuyển phương trình tham số sang tổng quát',
        problem: 'Chuyển đường thẳng $d: \\begin{cases} x = 2 + 3t \\\\ y = -1 + 4t \\end{cases}$ sang dạng tổng quát.',
        solution:
          'Đường thẳng đi qua $M(2; -1)$ và có VTCP $\\vec{u} = (3; 4) \\Rightarrow$ VTPT $\\vec{n} = (4; -3)$. PTTQ: $4(x - 2) - 3(y + 1) = 0 \\iff 4x - 3y - 11 = 0$.',
      },
    ],
  },
  {
    id: 'bai20',
    chapterId: 'ch7',
    chapterTitle: 'Chương VII: Phương pháp tọa độ trong mặt phẳng',
    semester: 2,
    lessonNumber: 20,
    title: 'Vị trí tương đối giữa hai đường thẳng. Góc và khoảng cách',
    summary:
      'Xét vị trí tương đối (cắt nhau, song song, trùng nhau), tính góc giữa hai đường thẳng và tính khoảng cách từ một điểm đến một đường thẳng.',
    keyFormulas: [
      {
        title: 'Góc giữa hai đường thẳng ($0^\\circ \\le \\varphi \\le 90^\\circ$)',
        content:
          '$$\\cos\\varphi = \\dfrac{|\\vec{n}_1 \\cdot \\vec{n}_2|}{|\\vec{n}_1|\\cdot|\\vec{n}_2|} = \\dfrac{|a_1 a_2 + b_1 b_2|}{\\sqrt{a_1^2 + b_1^2}\\cdot\\sqrt{a_2^2 + b_2^2}}$$',
      },
      {
        title: 'Khoảng cách từ điểm $M(x_0; y_0)$ đến $\\Delta: ax + by + c = 0$',
        content: '$$d(M, \\Delta) = \\dfrac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$$',
      },
    ],
    methods: [
      'Góc giữa hai đường thẳng luôn từ $0^\\circ$ đến $90^\\circ$ nên tử số của $\\cos\\varphi$ **bắt buộc có dấu giá trị tuyệt đối**.',
      'Khoảng cách giữa hai đường thẳng song song $\\Delta_1 \\parallel \\Delta_2$: lấy một điểm $M$ bất kì trên $\\Delta_1$ rồi tính $d(M, \\Delta_2)$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tính khoảng cách từ điểm đến đường thẳng',
        problem: 'Tính khoảng cách từ điểm $M(2; -1)$ đến đường thẳng $\\Delta: 3x - 4y + 5 = 0$.',
        solution:
          '$d(M, \\Delta) = \\dfrac{|3(2) - 4(-1) + 5|}{\\sqrt{3^2 + (-4)^2}} = \\dfrac{|6 + 4 + 5|}{5} = \\dfrac{15}{5} = 3$.',
      },
      {
        title: 'Ví dụ 2: Tính góc giữa hai đường thẳng',
        problem: 'Tính góc giữa $\\Delta_1: x + 2y - 3 = 0$ và $\\Delta_2: 3x - y + 1 = 0$.',
        solution:
          '$\\vec{n}_1 = (1; 2)$, $\\vec{n}_2 = (3; -1)$. Ta có $\\cos\\varphi = \\dfrac{|1\\cdot 3 + 2(-1)|}{\\sqrt{1^2 + 2^2}\\cdot\\sqrt{3^2 + (-1)^2}} = \\dfrac{1}{\\sqrt{5}\\cdot\\sqrt{10}} = \\dfrac{1}{5\\sqrt{2}} = \\dfrac{\\sqrt{2}}{10}$, suy ra $\\varphi \\approx 81{,}87^\\circ$.',
      },
    ],
  },
  {
    id: 'bai21',
    chapterId: 'ch7',
    chapterTitle: 'Chương VII: Phương pháp tọa độ trong mặt phẳng',
    semester: 2,
    lessonNumber: 21,
    title: 'Đường tròn trong mặt phẳng tọa độ',
    summary:
      'Nhận diện tâm và bán kính đường tròn từ cả phương trình chính tắc và khai triển, viết phương trình đường tròn và phương trình tiếp tuyến của đường tròn.',
    keyFormulas: [
      {
        title: 'Phương trình chính tắc tâm $I(a; b)$, bán kính $R$',
        content: '$$(x - a)^2 + (y - b)^2 = R^2$$',
      },
      {
        title: 'Dạng khai triển $x^2 + y^2 - 2ax - 2by + c = 0$',
        content: 'Là đường tròn khi $a^2 + b^2 - c > 0$; khi đó tâm $I(a; b)$ và $R = \\sqrt{a^2 + b^2 - c}$.',
      },
      {
        title: 'Tiếp tuyến tại điểm $M_0(x_0; y_0) \\in (C)$',
        content: 'Đi qua $M_0$ và có VTPT là $\\overrightarrow{IM_0} = (x_0 - a; y_0 - b)$.',
      },
    ],
    methods: [
      'Khi đọc tâm từ $x^2 + y^2 + Ax + By + C = 0$: lấy hệ số của $x$ và $y$ **chia cho $-2$** để ra tọa độ tâm $(a; b) = (-\\frac{A}{2}; -\\frac{B}{2})$.',
      'Đường tròn tiếp xúc với đường thẳng $\\Delta$: bán kính $R = d(I, \\Delta)$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tìm tâm và bán kính từ dạng khai triển',
        problem: 'Tìm tâm $I$ và bán kính $R$ của đường tròn $(C): x^2 + y^2 - 6x + 4y - 3 = 0$.',
        solution:
          'Ta có $a = \\dfrac{-(-6)}{2} = 3$, $b = \\dfrac{-(4)}{2} = -2$, $c = -3$. Bán kính $R = \\sqrt{3^2 + (-2)^2 - (-3)} = \\sqrt{16} = 4$. Vậy $I(3; -2), R = 4$.',
      },
      {
        title: 'Ví dụ 2: Viết phương trình tiếp tuyến tại một điểm',
        problem: 'Viết phương trình tiếp tuyến của $(C): (x - 1)^2 + (y + 2)^2 = 25$ tại điểm $M(4; 2)$.',
        solution:
          'Tâm $I(1; -2) \\Rightarrow \\overrightarrow{IM} = (3; 4)$ là VTPT của tiếp tuyến. Phương trình: $3(x - 4) + 4(y - 2) = 0 \\iff 3x + 4y - 20 = 0$.',
      },
    ],
  },
  {
    id: 'bai22',
    chapterId: 'ch7',
    chapterTitle: 'Chương VII: Phương pháp tọa độ trong mặt phẳng',
    semester: 2,
    lessonNumber: 22,
    title: 'Ba đường conic',
    summary:
      'Làm quen với phương trình chính tắc và các yếu tố hình học (tiêu điểm, tiêu cự, trục đối xứng, tâm sai) của ba đường Conic: Elip, Hypebol và Parabol.',
    keyFormulas: [
      {
        title: 'Elip: $\\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1 \\; (a > b > 0)$',
        content:
          '$c = \\sqrt{a^2 - b^2}$; Tiêu điểm $F_1(-c; 0), F_2(c; 0)$; Trục lớn $2a$, trục nhỏ $2b$, tiêu cự $2c$.',
      },
      {
        title: 'Hypebol: $\\dfrac{x^2}{a^2} - \\dfrac{y^2}{b^2} = 1 \\; (a, b > 0)$',
        content: '$c = \\sqrt{a^2 + b^2}$; Tiêu điểm $F_1(-c; 0), F_2(c; 0)$; Trục thực $2a$, trục ảo $2b$, tiêu cự $2c$.',
      },
      {
        title: 'Parabol: $y^2 = 2px \\; (p > 0)$',
        content: 'Tiêu điểm $F\\left(\\dfrac{p}{2}; 0\\right)$, đường chuẩn $\\Delta: x = -\\dfrac{p}{2}$.',
      },
    ],
    methods: [
      'Phân biệt kĩ công thức tính $c$: ở **Elip** thì $c^2 = a^2 - b^2$ (vì $a > c$), còn ở **Hypebol** thì $c^2 = a^2 + b^2$ (vì $c > a$).',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Các yếu tố của Elip',
        problem: 'Cho elip $(E): \\dfrac{x^2}{169} + \\dfrac{y^2}{144} = 1$. Tìm độ dài trục lớn, trục nhỏ và tiêu cự.',
        solution:
          '$a = 13, b = 12 \\Rightarrow c = \\sqrt{169 - 144} = 5$. Trục lớn $2a = 26$, trục nhỏ $2b = 24$, tiêu cự $2c = 10$.',
      },
      {
        title: 'Ví dụ 2: Tìm tiêu điểm và đường chuẩn Parabol',
        problem: 'Tìm tiêu điểm $F$ và đường chuẩn của parabol $(P): y^2 = 12x$.',
        solution:
          'Ta có $2p = 12 \\Rightarrow p = 6$. Vậy tiêu điểm $F(3; 0)$ và đường chuẩn $\\Delta: x = -3$.',
      },
    ],
  },

  // ================= CHƯƠNG VIII: ĐẠI SỐ TỔ HỢP (HK2) =================
  {
    id: 'bai23',
    chapterId: 'ch8',
    chapterTitle: 'Chương VIII: Đại số tổ hợp',
    semester: 2,
    lessonNumber: 23,
    title: 'Quy tắc đếm',
    summary:
      'Hai quy tắc nền tảng của tổ hợp: Quy tắc cộng (chia trường hợp rời nhau) và Quy tắc nhân (chia các công đoạn liên tiếp), kết hợp sơ đồ cây.',
    keyFormulas: [
      {
        title: 'Quy tắc cộng',
        content: 'Công việc hoàn thành theo phương án $A$ ($m$ cách) **hoặc** phương án $B$ ($n$ cách) $\\implies m + n$ cách.',
      },
      {
        title: 'Quy tắc nhân',
        content: 'Công việc gồm 2 bước liên tiếp: bước 1 có $m$ cách **và** bước 2 có $n$ cách $\\implies m \\cdot n$ cách.',
      },
    ],
    methods: [
      'Phân biệt "HOẶC" (đã xong việc $\\rightarrow$ **cộng**) với "VÀ" (chưa xong việc, phải làm tiếp $\\rightarrow$ **nhân**).',
      'Với bài toán lập số có điều kiện (chẵn/lẻ, chia hết, khác nhau), luôn **chọn chữ số có điều kiện ràng buộc chặt nhất trước** (thường là chữ số hàng đơn vị hoặc chữ số đầu $\\ne 0$).',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Lập số tự nhiên có chữ số khác nhau',
        problem: 'Từ tập $\\{0; 1; 2; 3; 4; 5\\}$, lập được bao nhiêu số tự nhiên gồm $3$ chữ số đôi một khác nhau?',
        solution:
          'Chọn chữ số hàng trăm $a \\ne 0$: $5$ cách. Chọn hàng chục $b \\ne a$: $5$ cách. Chọn hàng đơn vị $c \\ne a, b$: $4$ cách. Theo quy tắc nhân có $5 \\times 5 \\times 4 = 100$ số.',
      },
      {
        title: 'Ví dụ 2: Kết hợp quy tắc cộng và nhân',
        problem: 'Một quán có $4$ món phở và $3$ món bún; $5$ loại trà và $2$ loại cà phê. Có bao nhiêu cách chọn $1$ món ăn và $1$ đồ uống?',
        solution:
          'Chọn 1 món ăn: $4 + 3 = 7$ cách. Chọn 1 đồ uống: $5 + 2 = 7$ cách. Tổng số cách chọn cả hai: $7 \\times 7 = 49$ cách.',
      },
    ],
  },
  {
    id: 'bai24',
    chapterId: 'ch8',
    chapterTitle: 'Chương VIII: Đại số tổ hợp',
    semester: 2,
    lessonNumber: 24,
    title: 'Hoán vị, chỉnh hợp và tổ hợp',
    summary:
      'Phân biệt chính xác khi nào dùng Hoán vị $P_n$, Chỉnh hợp $A_n^k$ (có xếp thứ tự) và Tổ hợp $C_n^k$ (không phân biệt thứ tự).',
    keyFormulas: [
      {
        title: 'Hoán vị ($n$ phần tử sắp vào $n$ vị trí)',
        content: '$$P_n = n! = 1 \\cdot 2 \\cdots n$$',
      },
      {
        title: 'Chỉnh hợp (chọn $k$ từ $n$ và **có sắp thứ tự**)',
        content: '$$A_n^k = \\dfrac{n!}{(n - k)!} = n(n - 1)\\cdots(n - k + 1)$$',
      },
      {
        title: 'Tổ hợp (chọn $k$ từ $n$ và **không sắp thứ tự**)',
        content: '$$C_n^k = \\dfrac{n!}{k!(n - k)!} = C_n^{n-k}$$',
      },
    ],
    methods: [
      'Mẹo nhận biết nhanh: Thử đổi chỗ $2$ phần tử vừa chọn — nếu tạo ra kết quả **khác** (xếp hàng, chức vụ khác nhau, lập số) dùng $A_n^k$; nếu kết quả **vẫn vậy** (chọn ban đại diện, chọn bi, vẽ đoạn thẳng) dùng $C_n^k$.',
      'Với bài toán "có ít nhất 1 ...", thường dùng **phương pháp phần bù**: Tổng số cách $-$ Số cách không thỏa mãn.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Chỉnh hợp vs Tổ hợp',
        problem: 'Tổ 1 có $10$ học sinh. Tính số cách: a) Chọn $3$ bạn đi trực nhật; b) Chọn $3$ bạn làm tổ trưởng, tổ phó và thủ quỹ.',
        solution:
          'a) Vai trò như nhau (không thứ tự): $C_{10}^3 = 120$ cách. b) Phân công 3 chức vụ khác nhau (có thứ tự): $A_{10}^3 = 10 \\cdot 9 \\cdot 8 = 720$ cách.',
      },
      {
        title: 'Ví dụ 2: Phương pháp phần bù',
        problem: 'Có $6$ nam và $4$ nữ. Chọn $3$ bạn sao cho có ít nhất $1$ nữ.',
        solution:
          'Tổng số cách chọn $3$ từ $10$ bạn là $C_{10}^3 = 120$. Số cách chọn toàn nam ($0$ nữ) là $C_6^3 = 20$. Vậy số cách thỏa mãn là $120 - 20 = 100$ cách.',
      },
    ],
  },
  {
    id: 'bai25',
    chapterId: 'ch8',
    chapterTitle: 'Chương VIII: Đại số tổ hợp',
    semester: 2,
    lessonNumber: 25,
    title: 'Nhị thức Newton',
    summary:
      'Khai triển lũy thừa $(a + b)^n$ với $n = 4, 5$ theo SGK Toán 10 mới, tìm hệ số của số hạng chứa $x^k$ và tính tổng các hệ số trong khai triển.',
    keyFormulas: [
      {
        title: 'Công thức khai triển bậc 4 và bậc 5',
        content:
          '$$(a + b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$$ $$(a + b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5$$',
      },
      {
        title: 'Số hạng tổng quát thứ $k + 1$',
        content: '$$T_{k+1} = C_n^k a^{n-k} b^k \\quad (0 \\le k \\le n)$$',
      },
    ],
    methods: [
      'Để tìm tổng tất cả các hệ số của đa thức $P(x) = (ax + b)^n$, chỉ cần thay **$x = 1$** vào $P(x)$: $S = (a + b)^n$.',
      'Khi tìm hệ số của $x^m$, viết số hạng tổng quát $C_n^k A^{n-k} B^k$, gom phần số riêng và lũy thừa của $x$ riêng, rồi cho số mũ của $x$ bằng $m$.',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Tìm hệ số của một số hạng',
        problem: 'Tìm hệ số của $x^3$ trong khai triển $(2x - 1)^5$.',
        solution:
          'Số hạng tổng quát: $C_5^k (2x)^{5-k}(-1)^k = C_5^k 2^{5-k}(-1)^k x^{5-k}$. Để có $x^3$ cần $5 - k = 3 \\iff k = 2$. Hệ số là $C_5^2 \\cdot 2^3 \\cdot (-1)^2 = 10 \\cdot 8 \\cdot 1 = 80$.',
      },
      {
        title: 'Ví dụ 2: Tính tổng các hệ số',
        problem: 'Tính tổng các hệ số trong khai triển $(3x - 5)^4$.',
        solution: 'Thay $x = 1$ ta được tổng các hệ số là $(3 \\cdot 1 - 5)^4 = (-2)^4 = 16$.',
      },
    ],
  },

  // ================= CHƯƠNG IX: XÁC SUẤT THEO ĐỊNH NGHĨA CỔ ĐIỂN (HK2) =================
  {
    id: 'bai26',
    chapterId: 'ch9',
    chapterTitle: 'Chương IX: Tính xác suất theo định nghĩa cổ điển',
    semester: 2,
    lessonNumber: 26,
    title: 'Biến cố và định nghĩa cổ điển của xác suất',
    summary:
      'Làm quen với phép thử ngẫu nhiên, không gian mẫu $\\Omega$, biến cố $A$, biến cố đối $\\overline{A}$ và công thức tính xác suất cổ điển khi các kết quả đồng khả năng.',
    keyFormulas: [
      {
        title: 'Công thức xác suất cổ điển',
        content: '$$P(A) = \\dfrac{n(A)}{n(\\Omega)}, \\qquad 0 \\le P(A) \\le 1$$',
      },
      {
        title: 'Biến cố chắc chắn & Biến cố không thể',
        content: '$P(\\Omega) = 1$, $P(\\varnothing) = 0$.',
      },
    ],
    methods: [
      'Xác định rõ phép thử để đếm đúng $n(\\Omega)$ (ví dụ: gieo $k$ đồng xu có $2^k$ kết quả, gieo $k$ xúc xắc có $6^k$ kết quả, rút đồng thời $k$ vật từ $n$ vật có $C_n^k$ kết quả).',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Gieo hai con xúc xắc',
        problem: 'Gieo một con xúc xắc cân đối $2$ lần liên tiếp. Tính xác suất để tổng số chấm xuất hiện bằng $7$.',
        solution:
          'Số phần tử không gian mẫu $n(\\Omega) = 6 \\times 6 = 36$. Các cặp có tổng bằng 7: $(1;6), (2;5), (3;4), (4;3), (5;2), (6;1)$ nên $n(A) = 6$. Vậy $P(A) = \\dfrac{6}{36} = \\dfrac{1}{6}$.',
      },
      {
        title: 'Ví dụ 2: Rút ngẫu nhiên hai viên bi',
        problem: 'Hộp có $4$ bi đỏ và $6$ bi xanh. Rút ngẫu nhiên $2$ viên bi. Tính xác suất rút được $2$ bi cùng màu đỏ.',
        solution:
          '$n(\\Omega) = C_{10}^2 = 45$; $n(A) = C_4^2 = 6$. Suy ra $P(A) = \\dfrac{6}{45} = \\dfrac{2}{15}$.',
      },
    ],
  },
  {
    id: 'bai27',
    chapterId: 'ch9',
    chapterTitle: 'Chương IX: Tính xác suất theo định nghĩa cổ điển',
    semester: 2,
    lessonNumber: 27,
    title: 'Thực hành tính xác suất theo định nghĩa cổ điển',
    summary:
      'Vận dụng quy tắc đếm, tổ hợp và quy tắc biến cố đối để giải các bài toán xác suất tổng hợp thường gặp trong đề thi Cuối học kì 2.',
    keyFormulas: [
      {
        title: 'Quy tắc biến cố đối',
        content: '$$P(\\overline{A}) = 1 - P(A) = 1 - \\dfrac{n(\\overline{A})}{n(\\Omega)}$$',
      },
      {
        title: 'Kết hợp tổ hợp trong tính xác suất',
        content:
          'Khi chọn đồng thời $k$ phần tử từ $n$ phần tử thì $n(\\Omega) = C_n^k$; sau đó chia trường hợp hoặc dùng quy tắc nhân để đếm $n(A)$.',
      },
    ],
    methods: [
      'Khi đề bài hỏi xác suất của biến cố có cụm từ **"có ít nhất một..."**, **"không cùng..."**, **"tích là số chẵn..."**: hãy tính xác suất của biến cố đối $\\overline{A}$ rồi lấy $1 - P(\\overline{A})$.',
      'Kết hợp sơ đồ hình cây cho các phép thử nhiều bước (rút lần lượt, tung đồng xu nhiều lần).',
    ],
    examples: [
      {
        title: 'Ví dụ 1: Dùng biến cố đối cho bài toán chọn bi',
        problem: 'Hộp có $5$ bi đỏ và $4$ bi xanh. Lấy ngẫu nhiên $3$ viên bi. Tính xác suất để có ít nhất $1$ viên bi đỏ.',
        solution:
          '$n(\\Omega) = C_9^3 = 84$. Gọi $\\overline{A}$ là biến cố "không có bi đỏ nào" (tức cả $3$ bi đều xanh): $n(\\overline{A}) = C_4^3 = 4$. Suy ra $P(A) = 1 - \\dfrac{4}{84} = \\dfrac{20}{21}$.',
      },
      {
        title: 'Ví dụ 2: Xác suất tích hai số là số chẵn',
        problem: 'Chọn ngẫu nhiên $2$ số từ tập $\\{1; 2; 3; 4; 5; 6; 7\\}$. Tính xác suất để tích hai số là số chẵn.',
        solution:
          '$n(\\Omega) = C_7^2 = 21$. Tích hai số lẻ khi cả hai số đều lẻ (có $4$ số lẻ $\\{1; 3; 5; 7\\}$): $n(\\overline{A}) = C_4^2 = 6$. Vậy $P(A) = 1 - \\dfrac{6}{21} = \\dfrac{15}{21} = \\dfrac{5}{7}$.',
      },
    ],
  },
];

export function getLectureById(lessonId: string): LessonLecture | null {
  return LECTURES_DATA.find((l) => l.id === lessonId) ?? null;
}
