import type { Exercise } from '../data/exercises';
import type { MuscleGroup } from '../data/muscleMap';
import type { Habit, WorkoutSet } from '../state';
import { dayKey } from './date.ts';

const SECONDARY_SHARE = 0.5;

/** Вес одной гантели × повторения: пара гантелей не удваивает объём */
const setVolume = (set: WorkoutSet) => set.weightKg * set.reps;

/** Подходы тренировки за день */
export const habitSets = (habit: Habit, sets: WorkoutSet[], day: string) =>
  sets.filter((set) => set.habitId === habit.id && dayKey(set.completedAt) === day);

export function totals(sets: WorkoutSet[]) {
  return {
    sets: sets.length,
    reps: sets.reduce((sum, set) => sum + set.reps, 0),
    volume: sets.reduce((sum, set) => sum + setVolume(set), 0),
  };
}

export function volumeByDay(sets: WorkoutSet[]) {
  const days = new Map<string, number>();
  for (const set of sets) {
    const day = dayKey(set.completedAt);
    days.set(day, (days.get(day) ?? 0) + setVolume(set));
  }
  return days;
}

/** Доля от самой нагруженной группы, 0..1 */
export function muscleLoad(sets: WorkoutSet[], exerciseById: Map<string, Exercise>) {
  const load: Partial<Record<MuscleGroup, number>> = {};
  for (const set of sets) {
    exerciseById.get(set.exerciseId)?.muscleGroups.forEach((muscle, i) => {
      load[muscle] = (load[muscle] ?? 0) + setVolume(set) * (i === 0 ? 1 : SECONDARY_SHARE);
    });
  }
  const max = Math.max(...Object.values(load));
  for (const muscle of Object.keys(load) as MuscleGroup[]) load[muscle]! /= max;
  return load;
}

export const formatWeight = (kg: number) =>
  `${kg.toLocaleString('ru-RU', { maximumFractionDigits: 2 })} кг`;

const rules = new Intl.PluralRules('ru');

export function plural(n: number, one: string, few: string, many: string) {
  const rule = rules.select(n);
  return rule === 'one' ? one : rule === 'few' ? few : many;
}
