import { targetOf, type Exercise } from '../data/exercises.ts';
import type { MuscleGroup } from '../data/muscleMap';
import type { Habit, WorkoutSet } from '../state';
import { addDays, dayKey, isScheduled } from './date.ts';

const SECONDARY_SHARE = 0.5;
// shortcut: подход без гантелей грузит мышцы как гантель 10 кг, понадобится точность — спрашивать вес тела
const BODYWEIGHT_LOAD_KG = 10;

/** Вес одной гантели × повторения: пара гантелей не удваивает объём */
const setVolume = (set: WorkoutSet) => set.weightKg * set.reps;

/** Подходы тренировки за день */
export const habitSets = (habit: Habit, sets: WorkoutSet[], day: string) =>
  sets.filter((set) => set.habitId === habit.id && dayKey(set.completedAt) === day);

export const isDone = (set: Pick<WorkoutSet, 'reps'>) => set.reps > 0;

/** Пропущенные подходы в итог не входят */
export function totals(sets: WorkoutSet[]) {
  return {
    sets: sets.filter(isDone).length,
    reps: sets.reduce((sum, set) => sum + set.reps, 0),
    volume: sets.reduce((sum, set) => sum + setVolume(set), 0),
  };
}

/**
 * Неделя без пропусков: каждая тренировка по плану или вне его сделана целиком.
 * Сверяется с нынешним планом: если в нём прибавилось подходов, нагрузка уже повышена
 */
export function isFullWeek(
  habits: Habit[],
  sets: WorkoutSet[],
  exerciseById: Map<string, Exercise>,
  monday: string,
) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const weekSets = sets.filter((set) => days.includes(dayKey(set.completedAt)));
  if (weekSets.length === 0 || !weekSets.every(isDone)) return false;
  return days.every((day) =>
    habits.every((habit) => {
      const done = habitSets(habit, weekSets, day);
      const planned = isScheduled(habit, day) && day >= (habit.scheduledSince ?? '');
      if (!planned && done.length === 0) return true;
      return habit.exerciseIds.every((id) => {
        const exercise = exerciseById.get(id);
        const count = done.filter((set) => set.exerciseId === id).length;
        return !exercise || count >= targetOf(habit, exercise).sets;
      });
    }),
  );
}

export function groupBy<T>(items: T[], keyOf: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}

/** Первая группа упражнения — основная, остальные помогают */
export const muscleShare = (index: number) => (index === 0 ? 1 : SECONDARY_SHARE);

/** Доля от самой нагруженной группы, 0..1 */
export function muscleLoad(
  sets: Pick<WorkoutSet, 'exerciseId' | 'weightKg' | 'reps'>[],
  exerciseById: Map<string, Exercise>,
) {
  const load: Partial<Record<MuscleGroup, number>> = {};
  for (const set of sets.filter(isDone)) {
    const total = (set.weightKg || BODYWEIGHT_LOAD_KG) * set.reps;
    exerciseById.get(set.exerciseId)?.muscleGroups.forEach((muscle, i) => {
      load[muscle] = (load[muscle] ?? 0) + total * muscleShare(i);
    });
  }
  const max = Math.max(...Object.values(load));
  for (const muscle of Object.keys(load) as MuscleGroup[]) load[muscle]! /= max;
  return load;
}

/** Нагрузка по плану: веса ещё неизвестны, поэтому у всех упражнений они равны */
export const plannedLoad = (
  habit: Pick<Habit, 'exerciseIds' | 'targets'>,
  exerciseById: Map<string, Exercise>,
) =>
  muscleLoad(
    habit.exerciseIds.flatMap((exerciseId) => {
      const exercise = exerciseById.get(exerciseId);
      if (!exercise) return [];
      const { sets, reps } = targetOf(habit, exercise);
      return { exerciseId, weightKg: 0, reps: sets * reps };
    }),
    exerciseById,
  );

export const formatWeight = (kg: number) =>
  `${kg.toLocaleString('ru-RU', { maximumFractionDigits: 2 })} кг`;

const rules = new Intl.PluralRules('ru');

export function plural(n: number, one: string, few: string, many: string) {
  const rule = rules.select(n);
  return rule === 'one' ? one : rule === 'few' ? few : many;
}

export function describeSets(sets: WorkoutSet[]) {
  const sum = totals(sets);
  const skipped = sets.length - sum.sets;
  if (skipped === sets.length) return `пропущено: ${skipped}`;
  const parts = [
    `${sum.sets} ${plural(sum.sets, 'подход', 'подхода', 'подходов')}`,
    `${sum.reps} ${plural(sum.reps, 'повторение', 'повторения', 'повторений')}`,
  ];
  if (sum.volume > 0) parts.push(`объём ${formatWeight(sum.volume)}`);
  if (skipped > 0) parts.push(`пропущено: ${skipped}`);
  return parts.join(', ');
}
