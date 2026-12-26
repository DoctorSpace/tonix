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
  movement?: 'push-up' | 'squat';
  defaultSets: number;
  defaultReps: number;
  description: string;
  /** Упражнение, чей рисунок показывать, если своего нет */
  picture?: string;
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
    movement: 'squat',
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
    // Остаётся в списке ради подходов, которые уже записаны
    removed: true,
  },
  {
    id: 'push-up',
    name: 'Отжимания',
    muscleGroups: ['chest', 'triceps', 'shoulders'],
    equipment: 'bodyweight',
    movement: 'push-up',
    defaultSets: 3,
    defaultReps: 10,
    description:
      'Ладони чуть шире плеч, тело — прямая линия от макушки до пяток. Опускайся, пока грудь почти не коснётся пола, локти держи под углом около 45° к корпусу. Поясницу не прогибай.',
  },
  {
    id: 'wide-push-up',
    name: 'Отжимания широким хватом',
    muscleGroups: ['chest', 'shoulders', 'triceps'],
    equipment: 'bodyweight',
    movement: 'push-up',
    defaultSets: 3,
    defaultReps: 10,
    description:
      'Поставь ладони заметно шире плеч. Опускайся медленно и не разводи локти выше уровня плеч. Если в плечах неприятно, поставь руки уже.',
    picture: 'push-up',
    pictureNote: 'На рисунке обычные отжимания, руки ставь шире.',
  },
  {
    id: 'close-push-up',
    name: 'Отжимания узким хватом',
    muscleGroups: ['triceps', 'chest', 'shoulders'],
    equipment: 'bodyweight',
    movement: 'push-up',
    defaultSets: 3,
    defaultReps: 8,
    description:
      'Поставь ладони рядом под грудью. Опускайся, ведя локти вдоль корпуса. Если болят запястья, раздвинь ладони до ширины плеч.',
  },
  {
    id: 'decline-push-up',
    name: 'Отжимания с ногами на опоре',
    muscleGroups: ['chest', 'shoulders', 'triceps'],
    equipment: 'bodyweight',
    movement: 'push-up',
    defaultSets: 3,
    defaultReps: 8,
    description:
      'Тяжелее обычных. Поставь носки на устойчивую скамью или диван, ладони на пол чуть шире плеч. Напряги пресс, чтобы поясница не провисала.',
  },
  {
    id: 'bodyweight-squat',
    name: 'Приседания',
    muscleGroups: ['quads', 'glutes'],
    equipment: 'bodyweight',
    movement: 'squat',
    defaultSets: 3,
    defaultReps: 15,
    description:
      'Стопы на ширине плеч, руки вытяни вперёд для равновесия. Садись, отводя таз назад, колени направляй по линии носков. Вставай через всю стопу, пятки не отрывай.',
    picture: 'squat',
    pictureNote: 'На рисунке вариант с гантелями, ноги двигаются так же.',
  },
];

export const exerciseTypes = {
  dumbbell: 'Гантели',
  'push-up': 'Отжимания',
  squat: 'Приседания',
};

export type ExerciseType = keyof typeof exerciseTypes;

/** Приседания с гантелями относятся сразу к двум типам */
export const isOfType = ({ equipment, movement }: Exercise, type: ExerciseType) =>
  equipment === type || movement === type;

export const targetOf = (habit: Habit, exercise: Exercise): Target =>
  habit.targets?.[exercise.id] ?? { sets: exercise.defaultSets, reps: exercise.defaultReps };
