import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSame, mergeState } from '../src/lib/merge.ts';

const habit = (id, more) => ({ id, title: id, exerciseIds: [], schedule: [1], streak: 0, ...more });
const set = (id, completedAt) => ({ id, exerciseId: 'squat', weightKg: 10, reps: 10, completedAt });
const state = (more) => ({ inventory: { dumbbells: [5] }, habits: [], sets: [], exercises: [], ...more });

test('подходы с двух устройств складываются по времени и без повторов', () => {
  const merged = mergeState(
    state({ sets: [set('1', '2026-12-21T10:00:00Z'), set('2', '2026-12-21T10:05:00Z')] }),
    state({ sets: [set('1', '2026-12-21T10:00:00Z'), set('3', '2026-12-21T10:03:00Z')] }),
  );
  assert.deepEqual(merged.sets.map(({ id }) => id), ['1', '3', '2']);
});

test('правка плана на одном устройстве не стирает тренировку с другого', () => {
  const edited = habit('a', { title: 'Ноги', updatedAt: '2026-12-22T10:00:00Z' });
  const trained = habit('a', { streak: 3, lastCompleted: '2026-12-21' });
  for (const [local, remote] of [[edited, trained], [trained, edited]]) {
    const [merged] = mergeState(state({ habits: [local] }), state({ habits: [remote] })).habits;
    assert.equal(merged.title, 'Ноги');
    assert.equal(merged.streak, 3);
    assert.equal(merged.lastCompleted, '2026-12-21');
  }
});

test('новое устройство не затирает инвентарь, а более поздняя правка побеждает', () => {
  const saved = state({ inventory: { dumbbells: [8, 12], updatedAt: '2026-12-21T10:00:00Z' } });
  assert.deepEqual(mergeState(state(), saved).inventory.dumbbells, [8, 12]);
  assert.deepEqual(mergeState(saved, state()).inventory.dumbbells, [8, 12]);
});

test('стёртые данные не возвращаются с другого устройства', () => {
  const resetAt = '2026-12-22T10:00:00Z';
  const wiped = state({ resetAt, habits: [habit('a', { updatedAt: resetAt })] });
  const old = state({
    habits: [habit('a', { streak: 5, lastCompleted: '2026-12-21' }), habit('mine')],
    exercises: [{ id: 'custom-1' }],
    sets: [set('old', '2026-12-21T10:00:00Z'), set('new', '2026-12-23T10:00:00Z')],
  });
  for (const merged of [mergeState(wiped, old), mergeState(old, wiped)]) {
    assert.deepEqual(merged.habits, wiped.habits);
    assert.deepEqual(merged.exercises, []);
    assert.deepEqual(merged.sets.map(({ id }) => id), ['new']);
  }
});

test('удалённый и исправленный подход не возвращается с другого устройства', () => {
  const at = '2026-12-21T10:00:00Z';
  const later = '2026-12-21T11:00:00Z';
  const old = state({ sets: [set('1', at), set('2', at)] });
  const edited = state({
    sets: [
      { ...set('1', at), removed: true, updatedAt: later },
      { ...set('2', at), reps: 8, updatedAt: later },
    ],
  });
  for (const { sets } of [mergeState(old, edited), mergeState(edited, old)]) {
    assert.deepEqual(sets.map(({ removed, reps }) => [!!removed, reps]), [[true, 10], [false, 8]]);
  }
});

test('разделы будущих версий сохраняются, повторное объединение ничего не меняет', () => {
  const local = state({ habits: [habit('a'), habit('x')] });
  const remote = state({ habits: [habit('y'), habit('a')], activities: [{ id: 's', type: 'steps' }] });
  const merged = mergeState(local, remote);
  assert.deepEqual(merged.activities, remote.activities);
  assert.ok(isSame(mergeState(local, merged), merged));
  assert.ok(isSame(mergeState(merged, merged), merged));
});
