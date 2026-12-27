import type { Habit } from '../state';

export type WorkoutPreset = Pick<Habit, 'title' | 'exerciseIds'>;

export const workoutPresets: WorkoutPreset[] = [
  {
    title: 'Всё тело A',
    exerciseIds: ['squat', 'bench-press', 'bent-over-row', 'lateral-raise', 'biceps-curl'],
  },
  {
    title: 'Всё тело B',
    exerciseIds: ['romanian-deadlift', 'overhead-press', 'bent-over-row', 'french-press'],
  },
  {
    title: 'Всё тело C',
    exerciseIds: ['lunge', 'push-up', 'upright-row', 'hammer-curl', 'calf-raise'],
  },
  {
    title: 'Грудь, плечи и трицепс',
    exerciseIds: ['bench-press', 'overhead-press', 'french-press', 'lateral-raise'],
  },
  {
    title: 'Спина и бицепс',
    exerciseIds: ['bent-over-row', 'upright-row', 'biceps-curl', 'hammer-curl'],
  },
  {
    title: 'Ноги',
    exerciseIds: ['squat', 'romanian-deadlift', 'lunge', 'calf-raise'],
  },
  {
    title: 'Верх тела',
    exerciseIds: ['bench-press', 'bent-over-row', 'overhead-press', 'biceps-curl', 'french-press'],
  },
  {
    title: 'Без гантелей: всё тело',
    exerciseIds: ['push-up', 'bodyweight-squat', 'close-push-up'],
  },
  {
    title: 'Без гантелей: отжимания',
    exerciseIds: ['decline-push-up', 'push-up', 'wide-push-up', 'close-push-up'],
  },
];
