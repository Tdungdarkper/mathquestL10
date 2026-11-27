import type { Chapter } from '../types/game';

export const TITLE_BG_IMAGE = '/src/assets/images/title_arena_bg_1795709401912.jpg';

export const CURRICULUM_CHAPTERS: Chapter[] = [
  {
    id: 'ch1',
    numberRoman: 'I',
    title: 'Mệnh đề và Tập hợp',
    boss: {
      id: 'boss-ch1',
      name: 'Thần Rừng Logic',
      title: 'Hộ Vệ Chân Lý & Tập Hợp',
      maxHp: 220,
      portraitUrl: '/src/assets/images/boss_logic_spirit_1795709402687.jpg',
      accentHex: '#10b981',
      signatureSkill: 'Phủ Định Lượng Từ',
    },
    lessons: [
      {
        id: 'bai1',
        chapterId: 'ch1',
        number: 1,
        title: 'Mệnh đề',
        topics: 'Mệnh đề chứa biến, phủ định, kéo theo, tương đương, ∀, ∃',
      },
      {
        id: 'bai2',
        chapterId: 'ch1',
        number: 2,
        title: 'Tập hợp và các phép toán trên tập hợp',
        topics: 'Giao A ∩ B, hợp A ∪ B, hiệu A \\ B, phần bù C_E A',
      },
    ],
  },
  {
    id: 'ch2',
    numberRoman: 'II',
    title: 'Bất phương trình và Hệ BPT bậc nhất hai ẩn',
    boss: {
      id: 'boss-ch2',
      name: 'Người Khổng Lồ Miền Nghiệm',
      title: 'Khối Đá Nửa Mặt Phẳng',
      maxHp: 250,
      portraitUrl: '/src/assets/images/boss_inequality_colossus_1795709401940.jpg',
      accentHex: '#f59e0b',
      signatureSkill: 'Chấn Động Biên Giới',
    },
    lessons: [
      {
        id: 'bai3',
        chapterId: 'ch2',
        number: 3,
        title: 'Bất phương trình bậc nhất hai ẩn',
        topics: 'Biểu diễn miền nghiệm trên mặt phẳng tọa độ Oxy',
      },
      {
        id: 'bai4',
        chapterId: 'ch2',
        number: 4,
        title: 'Hệ bất phương trình bậc nhất hai ẩn',
        topics: 'Tìm miền nghiệm đa giác, bài toán tối ưu đơn giản',
      },
    ],
  },
  {
    id: 'ch3',
    numberRoman: 'III',
    title: 'Hệ thức lượng trong tam giác',
    boss: {
      id: 'boss-ch3',
      name: 'Chiến Thần Lượng Giác',
      title: 'Chúa Tể Góc & Định Lý Sin-Cosin',
      maxHp: 280,
      portraitUrl: '/src/assets/images/boss_trig_wargod_1795709403498.jpg',
      accentHex: '#ef4444',
      signatureSkill: 'Nhật Thực Góc Bù',
    },
    lessons: [
      {
        id: 'bai5',
        chapterId: 'ch3',
        number: 5,
        title: 'Giá trị lượng giác của một góc từ 0° đến 180°',
        topics: 'Góc bù nhau, phụ nhau, công thức lượng giác cơ bản',
      },
      {
        id: 'bai6',
        chapterId: 'ch3',
        number: 6,
        title: 'Hệ thức lượng trong tam giác',
        topics: 'Định lí Cosin, Định lí Sin, diện tích S, bán kính R, r',
      },
    ],
  },
  {
    id: 'ch4',
    numberRoman: 'IV',
    title: 'Vectơ',
    boss: {
      id: 'boss-ch4',
      name: 'Hiệp Sĩ Không Gian Vectơ',
      title: 'Kỵ Sĩ Tọa Độ & Tích Vô Hướng',
      maxHp: 340,
      portraitUrl: '/src/assets/images/boss_vector_knight_1795709403906.jpg',
      accentHex: '#0ea5e9',
      signatureSkill: 'Xung Kích Trực Giao',
    },
    lessons: [
      {
        id: 'bai7',
        chapterId: 'ch4',
        number: 7,
        title: 'Các khái niệm mở đầu',
        topics: 'Vectơ cùng phương, cùng hướng, bằng nhau, độ dài',
      },
      {
        id: 'bai8',
        chapterId: 'ch4',
        number: 8,
        title: 'Tổng và hiệu của hai vectơ',
        topics: 'Quy tắc ba điểm, quy tắc hình bình hành, quy tắc hiệu',
      },
      {
        id: 'bai9',
        chapterId: 'ch4',
        number: 9,
        title: 'Tích của một vectơ với một số',
        topics: 'Tính chất trung điểm, trọng tâm tam giác, điều kiện cùng phương',
      },
      {
        id: 'bai10',
        chapterId: 'ch4',
        number: 10,
        title: 'Vectơ trong mặt phẳng tọa độ',
        topics: 'Tọa độ điểm, tọa độ vectơ, biểu thức tọa độ phép toán',
      },
      {
        id: 'bai11',
        chapterId: 'ch4',
        number: 11,
        title: 'Tích vô hướng của hai vectơ',
        topics: 'Góc giữa hai vectơ, tích vô hướng, điều kiện vuông góc',
      },
    ],
  },
  {
    id: 'ch5',
    numberRoman: 'V',
    title: 'Các số đặc trưng của mẫu số liệu không ghép nhóm',
    boss: {
      id: 'boss-ch5',
      name: 'Pháp Sư Thống Kê',
      title: 'Bậc Thầy Phương Sai & Tứ Phân Vị',
      maxHp: 300,
      portraitUrl: '/src/assets/images/boss_stats_sorcerer_1795709403885.jpg',
      accentHex: '#a855f7',
      signatureSkill: 'Bão Tố Độ Lệch Chuẩn',
    },
    lessons: [
      {
        id: 'bai12',
        chapterId: 'ch5',
        number: 12,
        title: 'Số gần đúng và sai số',
        topics: 'Quy tròn số gần đúng, sai số tuyệt đối và sai số tương đối',
      },
      {
        id: 'bai13',
        chapterId: 'ch5',
        number: 13,
        title: 'Các số đặc trưng đo xu thế trung tâm',
        topics: 'Số trung bình, trung vị, tứ phân vị Q1, Q2, Q3, mốt',
      },
      {
        id: 'bai14',
        chapterId: 'ch5',
        number: 14,
        title: 'Các số đặc trưng đo độ phân tán',
        topics: 'Khoảng biến thiên R, khoảng tứ phân vị ΔQ, phương sai s², độ lệch chuẩn s',
      },
    ],
  },
];

export const BOSS_RUSH_STAGES: Chapter[] = [
  CURRICULUM_CHAPTERS[0],
  CURRICULUM_CHAPTERS[2],
  CURRICULUM_CHAPTERS[3],
];

export function getChapterById(chapterId: string): Chapter {
  return CURRICULUM_CHAPTERS.find((c) => c.id === chapterId) ?? CURRICULUM_CHAPTERS[0];
}

export function getLessonById(lessonId: string) {
  for (const ch of CURRICULUM_CHAPTERS) {
    const found = ch.lessons.find((l) => l.id === lessonId);
    if (found) return found;
  }
  return null;
}
