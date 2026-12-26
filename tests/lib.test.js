import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { exercises, isOfType } from '../src/data/exercises.ts';
import { changeSchedule, currentStreak, lastMonday, removeHabit, streakAfterWorkout } from '../src/lib/date.ts';
import { describeSets, groupBy, habitSets, isFullWeek, muscleLoad, plannedLoad, totals } from '../src/lib/volume.ts';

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

test('отжимания не входят в объём, но грузят мышцы', () => {
  const sets = [
    { id: '1', exerciseId: 'push-up', weightKg: 0, reps: 10, completedAt: '2026-12-21T10:00:00Z' },
  ];
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  assert.deepEqual(totals(sets), { sets: 1, reps: 10, volume: 0 });
  assert.deepEqual(muscleLoad(sets, byId), { chest: 1, triceps: 0.5, shoulders: 0.5 });
});

test('нагрузка по плану учитывает подходы и повторения тренировки', () => {
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const plan = {
    ...habit('a', 1),
    exerciseIds: ['calf-raise', 'french-press', 'missing'],
    targets: { 'calf-raise': { sets: 2, reps: 10 }, 'french-press': { sets: 4, reps: 10 } },
  };
  assert.deepEqual(plannedLoad(plan, byId), { calves: 0.5, triceps: 1 });
  assert.deepEqual(plannedLoad(habit('b', 1), byId), {});
});

test('подходы делятся по дням, и у каждого дня свой итог', () => {
  const set = (completedAt, weightKg, reps) => ({ exerciseId: 'squat', completedAt, weightKg, reps });
  const days = groupBy(
    [set('2026-12-21T23:50:00', 10, 10), set('2026-12-22T00:10:00', 0, 1), set('2026-12-21T12:00:00', 10, 12)],
    ({ completedAt }) => completedAt.slice(0, 10),
  );
  assert.deepEqual([...days.keys()], ['2026-12-21', '2026-12-22']);
  assert.match(describeSets(days.get('2026-12-21')), /^2 подхода, 22 повторения, объём 220\sкг$/);
  assert.equal(describeSets(days.get('2026-12-22')), '1 подход, 1 повторение');
});

test('пропущенный подход не входит в итог и не грузит мышцы', () => {
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const done = { exerciseId: 'french-press', weightKg: 10, reps: 10 };
  const skipped = { exerciseId: 'bench-press', weightKg: 0, reps: 0 };
  assert.deepEqual(totals([done, skipped]), { sets: 1, reps: 10, volume: 100 });
  assert.deepEqual(muscleLoad([done, skipped], byId), { triceps: 1 });
  assert.deepEqual(muscleLoad([skipped], byId), {});
  assert.match(describeSets([done, skipped]), /, пропущено: 1$/);
  assert.equal(describeSets([skipped, skipped]), 'пропущено: 2');
});

test('прошлая неделя начинается с понедельника', () => {
  assert.equal(lastMonday('2026-12-28'), '2026-12-21');
  assert.equal(lastMonday('2027-01-03'), '2026-12-21');
  assert.equal(lastMonday('2027-01-04'), '2026-12-28');
});

test('нагрузку пора повышать только после недели без пропусков', () => {
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const plan = { exerciseIds: ['squat'], targets: { squat: { sets: 2, reps: 10 } } };
  const habits = [{ ...habit('a', 1), ...plan }, { ...habit('b', 3), ...plan }];
  const set = (habitId, day, reps = 10) => ({
    exerciseId: 'squat', habitId, weightKg: 10, reps, completedAt: `${day}T12:00:00`,
  });
  const a = [set('a', '2026-12-21'), set('a', '2026-12-21')];
  const b = [set('b', '2026-12-23'), set('b', '2026-12-23')];
  const full = (sets, plans = habits) => isFullWeek(plans, sets, byId, '2026-12-21');

  assert.equal(full([...a, ...b]), true);
  assert.equal(full([]), false);
  assert.equal(full(a), false, 'пропущен день по плану');
  assert.equal(full([...a, b[0]]), false, 'закончил раньше');
  assert.equal(full([...a, b[0], set('b', '2026-12-23', 0)]), false, 'пропустил подход');
  assert.equal(full([...a, ...b, set('b', '2026-12-25')]), false, 'лишняя тренировка не доделана');
  assert.equal(full(a, changeSchedule(habits, 'b', [3], '2026-12-24')), true, 'день появился в плане позже');
});

test('приседания с гантелями есть и в гантелях, и в приседаниях', () => {
  const idsOf = (type) => exercises.filter((item) => isOfType(item, type)).map(({ id }) => id);
  assert.deepEqual(idsOf('squat'), ['squat', 'bodyweight-squat']);
  assert.ok(idsOf('dumbbell').includes('squat'));
  assert.ok(!idsOf('dumbbell').includes('bodyweight-squat'));
});

test('у каждого упражнения есть оба рисунка', () => {
  for (const { id, picture = id } of exercises.filter(({ removed }) => !removed)) {
    for (const phase of [1, 2]) {
      const file = new URL(`../public/exercises/${picture}-${phase}.svg`, import.meta.url);
      assert.ok(existsSync(file), `${picture}-${phase}.svg`);
    }
  }
});
