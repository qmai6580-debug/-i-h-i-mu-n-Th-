import { GameConfig, Question } from '../types/game';

export const DEFAULT_CONFIG: GameConfig = {
  mode: 'SPEED',
  timePerQuestion: 30,
  pointsCorrect: 10,
  pointsWrong: 0,
  speedBonus: 3,
  autoAdvanceSeconds: 2.5,
  secretReward: 'Một tràng pháo tay thật lớn và một ngôi sao thi đua cho cả nhóm!',
  soundEnabled: true,
};

export const SAMPLE_QUESTIONS: Question[] = [
  {
    id: 'q-midpoint-1',
    content: 'Điểm M được gọi là trung điểm của đoạn thẳng AB khi nào?',
    options: {
      A: 'M nằm giữa hai điểm A và B.',
      B: 'MA = MB.',
      C: 'M nằm giữa hai điểm A, B và cách đều A, B (MA = MB).',
      D: 'Ba điểm A, B, M thẳng hàng.',
    },
    correctAnswer: 'C',
    explanation:
      'Trung điểm M của đoạn thẳng AB là điểm nằm giữa hai điểm A, B và cách đều A, B (tức là M nằm giữa A, B và MA = MB).',
    diagramId: 'midpoint_def',
  },
  {
    id: 'q-midpoint-2',
    content:
      'Cho ba điểm A, M, B thẳng hàng sao cho MA = MB = 4 cm. Trong các điều kiện sau, điều kiện nào đủ để khẳng định M là trung điểm của đoạn thẳng AB?',
    options: {
      A: 'A và B trùng nhau.',
      B: 'Điểm M nằm giữa hai điểm A và B.',
      C: 'Điểm A nằm giữa hai điểm M và B.',
      D: 'Độ dài đoạn MB lớn hơn MA.',
    },
    correctAnswer: 'B',
    explanation:
      'Vì đã có MA = MB = 4 cm, chỉ cần thêm điều kiện M nằm giữa A và B thì M là trung điểm của đoạn thẳng AB (khi đó AB = 8 cm).',
    diagramId: 'midpoint_cond',
  },
  {
    id: 'q-midpoint-3',
    content:
      'Cho đoạn thẳng AB có độ dài 12 cm. Gọi M là trung điểm của đoạn thẳng AB. Độ dài đoạn thẳng MA bằng bao nhiêu?',
    options: {
      A: '4 cm',
      B: '6 cm',
      C: '8 cm',
      D: '24 cm',
    },
    correctAnswer: 'B',
    explanation:
      'Vì M là trung điểm của đoạn thẳng AB nên MA = MB = AB : 2 = 12 : 2 = 6 cm.',
    diagramId: 'midpoint_find_ma',
  },
  {
    id: 'q-midpoint-4',
    content:
      'Biết M là trung điểm của đoạn thẳng AB và đoạn thẳng MA dài 5 cm. Độ dài đoạn thẳng MB và độ dài đoạn thẳng AB lần lượt là:',
    options: {
      A: 'MB = 5 cm và AB = 10 cm',
      B: 'MB = 10 cm và AB = 15 cm',
      C: 'MB = 2,5 cm và AB = 5 cm',
      D: 'MB = 5 cm và AB = 5 cm',
    },
    correctAnswer: 'A',
    explanation:
      'Vì M là trung điểm của AB nên MB = MA = 5 cm và AB = MA + MB = 5 + 5 = 10 cm.',
    diagramId: 'midpoint_find_mb',
  },
  {
    id: 'q-midpoint-5',
    content:
      'Bạn Nam muốn cắt một sợi dây ruy băng dài 18 cm thành hai đoạn bằng nhau để buộc quà. Vị trí cắt cách mỗi đầu sợi dây bao nhiêu xăng-ti-mét?',
    options: {
      A: '6 cm',
      B: '8 cm',
      C: '9 cm',
      D: '12 cm',
    },
    correctAnswer: 'C',
    explanation:
      'Vị trí cắt chính là trung điểm của sợi dây dài 18 cm. Do đó khoảng cách từ vị trí cắt đến mỗi đầu dây là 18 : 2 = 9 cm.',
    diagramId: 'midpoint_problem',
  },
];
