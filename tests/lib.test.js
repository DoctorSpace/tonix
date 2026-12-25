import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exercises } from '../src/data/exercises.ts';
import { changeSchedule, currentStreak, removeHabit, streakAfterWorkout } from '../src/lib/date.ts';
import { habitSets, muscleLoad, totals } from '../src/lib/volume.ts';

// 2026-12-21 — понедельник
const habit = (id, weekday, streak = 0, lastCompleted) => ({
  id, title: id, exerciseIds: [], schedule: [weekday], streak, lastCompleted,
});

test('дни отдыха не рвут серию, в том числе через границу года', () => {
  const habits = [habit('a', 1), habit('b', 3), habit('c', 5, 4, '2026-12-25')];
  assert.equal(currentStreak(habits, '2026-12-27'), 4);
  assert.equal(streakAfterWorkout(habits, '2026-12-28'), 5);
  assert.equal(currentStreak([habit('a', 1), habit('c', 5, 4, '2027-01-01')], '2027-01-04'), 4);
});

test('пропуск дня по расписанию сбрасывает серию', () => {
  const habits = [habit('a', 1, 4, '2026-12-21'), habit('b', 3), habit('c', 5)];
  assert.equal(currentStreak(habits, '2026-12-23'), 4);
  assert.equal(currentStreak(habits, '2026-12-24'), 0);
  assert.equal(streakAfterWorkout(habits, '2026-12-24'), 1);
});

test('вторая тренировка за день не удлиняет серию', () => {
  assert.equal(streakAfterWorkout([habit('a', 1, 4, '2026-12-21')], '2026-12-21'), 4);
  assert.equal(currentStreak([habit('a', 1)], '2026-12-21'), 0);
});

test('смена плана не рвёт серию задним числом, но новые дни пропускать нельзя', () => {
  const habits = [habit('a', 1, 4, '2026-12-21'), habit('b', 5)];
  const changed = changeSchedule(habits, 'b', [2, 4], '2026-12-23');
  assert.equal(currentStreak(changed, '2026-12-24'), 4);
  assert.equal(currentStreak(changed, '2026-12-25'), 0);
});

test('смена плана не возвращает потерянную серию', () => {
  const habits = [habit('a', 1, 4, '2026-12-21'), habit('b', 3)];
  assert.equal(currentStreak(changeSchedule(habits, 'b', [], '2026-12-24'), '2026-12-24'), 0);
});

test('удаление тренировки не рвёт серию, которая на ней держится', () => {
  const habits = removeHabit([habit('a', 1, 4, '2026-12-21'), habit('b', 5)], 'a', '2026-12-22');
  assert.equal(habits[0].removed, true);
  assert.equal(currentStreak(habits, '2026-12-29'), 0);
  assert.equal(currentStreak(habits, '2026-12-25'), 4);
  assert.equal(streakAfterWorkout(habits, '2026-12-25'), 5);
});

test('подход засчитывается только своей тренировке', () => {
  const a = { ...habit('a', 1), exerciseIds: ['squat'] };
  const b = { ...habit('b', 1), exerciseIds: ['squat'] };
  const sets = [
    { id: '1', exerciseId: 'squat', habitId: 'a', weightKg: 10, reps: 10, completedAt: '2026-12-21T12:00:00' },
  ];
  assert.equal(habitSets(a, sets, '2026-12-21').length, 1);
  assert.equal(habitSets(b, sets, '2026-12-21').length, 0);
});

test('объём считается по одной гантели, жим сильнее всего грузит грудь', () => {
  const sets = [
    { id: '1', exerciseId: 'bench-press', weightKg: 10, reps: 10, completedAt: '2026-12-21T10:00:00Z' },
  ];
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  assert.deepEqual(totals(sets), { sets: 1, reps: 10, volume: 100 });
  assert.deepEqual(muscleLoad(sets, byId), { chest: 1, triceps: 0.5, shoulders: 0.5 });
  assert.deepEqual(muscleLoad([], byId), {});
});
