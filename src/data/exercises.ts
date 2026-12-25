import type { Habit } from '../state';
import type { MuscleGroup } from './muscleMap';

export interface Target {
  sets: number;
  reps: number;
}

export interface Exercise {
  id: string;
  name: string;
  /** Первая группа — основная, остальные помогают */
  muscleGroups: MuscleGroup[];
  equipment: 'dumbbell' | 'bodyweight';
  defaultSets: number;
  defaultReps: number;
  description: string;
  /** Чем рисунок отличается от упражнения */
  pictureNote?: string;
  custom?: boolean;
  removed?: boolean;
  updatedAt?: string;
}

export const exercises: Exercise[] = [
  {
    id: 'bench-press',
    name: 'Жим лёжа',
    muscleGroups: ['chest', 'triceps', 'shoulders'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 10,
    description:
      'Ляг на скамью или на пол, сведи лопатки, стопы прижми к полу. Опускай гантели к краям груди, локти держи под углом около 45° к корпусу. Выжимай вверх, не сталкивая гантели.',
  },
  {
    id: 'overhead-press',
    name: 'Жим стоя',
    muscleGroups: ['shoulders', 'triceps'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 10,
    description:
      'Подними гантели к плечам, напряги пресс и ягодицы. Выжми вверх до прямых рук, не прогибаясь в пояснице. Опускай медленнее, чем поднимал.',
    pictureNote: 'На рисунке вариант сидя, руки двигаются так же.',
  },
  {
    id: 'french-press',
    name: 'Французский жим',
    muscleGroups: ['triceps'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 12,
    description:
      'Лёжа подними гантели над грудью. Сгибай только локти и опускай гантели к вискам, плечи не двигаются. Разгибай руки без рывка.',
  },
  {
    id: 'lateral-raise',
    name: 'Махи в стороны',
    muscleGroups: ['shoulders'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 12,
    description:
      'Стоя слегка согни локти. Поднимай руки в стороны до уровня плеч и не раскачивай корпус. Если приходится помогать спиной, возьми вес легче.',
  },
  {
    id: 'bent-over-row',
    name: 'Тяга в наклоне',
    muscleGroups: ['back', 'biceps', 'forearms'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 10,
    description:
      'Наклонись с прямой спиной, колени чуть согнуты. Тяни гантели к поясу и своди лопатки в верхней точке. Опускай до полного растяжения, спину не округляй.',
    pictureNote: 'На рисунке тяга одной рукой с опорой на скамью, локоть движется так же.',
  },
  {
    id: 'upright-row',
    name: 'Тяга к подбородку',
    muscleGroups: ['shoulders', 'biceps', 'forearms'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 12,
    description:
      'Держи гантели перед бёдрами. Веди их вверх вдоль корпуса, локти идут выше кистей. Остановись, когда локти дойдут до уровня плеч.',
  },
  {
    id: 'biceps-curl',
    name: 'Подъём на бицепс',
    muscleGroups: ['biceps', 'forearms'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 12,
    description:
      'Прижми локти к корпусу, ладони смотрят вперёд. Согни руки до конца и опусти под контролем. Корпус стоит на месте.',
  },
  {
    id: 'hammer-curl',
    name: 'Молотковые сгибания',
    muscleGroups: ['biceps', 'forearms'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 12,
    description:
      'Держи гантели ладонями друг к другу, как молотки. Сгибай руки, не разворачивая кисти. Локти остаются у корпуса.',
  },
  {
    id: 'squat',
    name: 'Приседания с гантелями',
    muscleGroups: ['quads', 'glutes'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 12,
    description:
      'Стопы на ширине плеч, гантели вдоль корпуса. Садись, отводя таз назад, колени направляй по линии носков. Вставай через всю стопу, пятки не отрывай.',
  },
  {
    id: 'romanian-deadlift',
    name: 'Румынская тяга',
    muscleGroups: ['hamstrings', 'glutes', 'back'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 10,
    description:
      'Колени чуть согнуты, спина прямая. Отводи таз назад и веди гантели вдоль ног до середины голени. Поднимайся за счёт ягодиц, а не поясницы.',
  },
  {
    id: 'lunge',
    name: 'Выпады',
    muscleGroups: ['quads', 'glutes', 'hamstrings'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 10,
    description:
      'Шагни вперёд и опустись, пока оба колена не согнутся под прямым углом. Оттолкнись передней ногой и вернись. Повторения считай на каждую ногу.',
  },
  {
    id: 'calf-raise',
    name: 'Подъём на носки',
    muscleGroups: ['calves'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 15,
    description:
      'Встань прямо, гантели вдоль корпуса. Поднимись на носки как можно выше и задержись на секунду. Опускайся медленно.',
    pictureNote: 'На рисунке штанга, а гантели держи в опущенных руках.',
  },
  {
    id: 'weighted-crunch',
    name: 'Скручивания с гантелью',
    muscleGroups: ['abs'],
    equipment: 'dumbbell',
    defaultSets: 3,
    defaultReps: 15,
    description:
      'Лёжа согни колени и держи гантель у груди. Отрывай от пола только лопатки, поясница прижата. Не тяни подбородок к груди.',
    pictureNote: 'На рисунке вариант без веса, гантель держи у груди.',
  },
];

export const targetOf = (habit: Habit, exercise: Exercise): Target =>
  habit.targets?.[exercise.id] ?? { sets: exercise.defaultSets, reps: exercise.defaultReps };
