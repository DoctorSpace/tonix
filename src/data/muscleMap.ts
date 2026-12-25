export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

export const muscleNames: Record<MuscleGroup, string> = {
  chest: 'Грудь',
  back: 'Спина',
  shoulders: 'Плечи',
  biceps: 'Бицепс',
  triceps: 'Трицепс',
  forearms: 'Предплечья',
  abs: 'Пресс',
  glutes: 'Ягодицы',
  quads: 'Квадрицепс',
  hamstrings: 'Бицепс бедра',
  calves: 'Икры',
};

type Point = [x: number, y: number];

// Координаты заданы для одной половины тела, x = 0 — ось симметрии
const mirror = (points: Point[]) => points.map(([x, y]): Point => [-x, y]);

function rounded(points: Point[], radius: number) {
  const towards = ([x, y]: Point, [tx, ty]: Point) => {
    const length = Math.hypot(tx - x, ty - y);
    const k = Math.min(radius, length / 2) / length;
    return `${(x + (tx - x) * k).toFixed(1)} ${(y + (ty - y) * k).toFixed(1)}`;
  };
  const corners = points.map((point, i) => {
    const prev = points.at(i - 1)!;
    const next = points[(i + 1) % points.length];
    return `${towards(point, prev)}Q${point.join(' ')} ${towards(point, next)}`;
  });
  return `M${corners.join('L')}Z`;
}

const pair = (half: Point[]) => rounded(half, 5) + rounded(mirror(half), 5);
const whole = (half: Point[], radius: number) =>
  rounded([...half, ...mirror(half).reverse()], radius);

export const silhouette = whole(
  [
    [11, 80], [12, 102], [48, 111], [62, 123], [68, 150], [78, 215], [88, 290], [91, 322],
    [80, 332], [71, 320], [70, 292], [58, 222], [48, 168], [44, 200], [36, 250], [44, 300],
    [46, 340], [42, 400], [36, 440], [38, 480], [32, 530], [32, 550], [42, 566], [13, 566],
    [14, 530], [12, 480], [10, 440], [8, 400], [3, 320],
  ],
  6,
);

const shoulders = pair([[44, 114], [60, 125], [66, 152], [52, 158], [48, 134]]);
const upperArm = pair([[52, 164], [67, 158], [75, 208], [59, 212]]);
const forearms = pair([[61, 222], [76, 218], [85, 284], [73, 287]]);

export interface MusclePath {
  muscle: MuscleGroup;
  d: string;
  /** Верхний край группы: над ним встаёт подпись */
  top: number;
}

export const front: MusclePath[] = [
  { muscle: 'shoulders', top: 114, d: shoulders },
  {
    muscle: 'chest',
    top: 118,
    d: pair([[2, 122], [38, 118], [45, 136], [46, 160], [30, 172], [2, 167]]),
  },
  { muscle: 'biceps', top: 158, d: upperArm },
  { muscle: 'forearms', top: 218, d: forearms },
  { muscle: 'abs', top: 177, d: whole([[24, 177], [25, 250], [14, 298]], 5) },
  {
    muscle: 'quads',
    top: 306,
    d: pair([[7, 328], [24, 306], [40, 306], [42, 340], [38, 400], [31, 430], [15, 430], [11, 396]]),
  },
];

export const back: MusclePath[] = [
  { muscle: 'shoulders', top: 114, d: shoulders },
  {
    muscle: 'back',
    top: 106,
    d: pair([[2, 106], [12, 108], [40, 117], [45, 136], [45, 168], [41, 200], [32, 248], [2, 256]]),
  },
  { muscle: 'triceps', top: 158, d: upperArm },
  { muscle: 'forearms', top: 218, d: forearms },
  {
    muscle: 'glutes',
    top: 262,
    d: pair([[2, 266], [34, 262], [41, 300], [40, 322], [22, 332], [4, 318]]),
  },
  {
    muscle: 'hamstrings',
    top: 332,
    d: pair([[8, 338], [22, 342], [41, 332], [40, 380], [32, 430], [15, 430]]),
  },
  {
    muscle: 'calves',
    top: 444,
    d: pair([[14, 444], [32, 444], [34, 476], [28, 516], [18, 516], [15, 476]]),
  },
];
