import type { AppState, Habit } from '../state';

/** Всё, кроме оформления: тема у каждого устройства своя */
export type SyncedState = Omit<AppState, 'settings'>;

// Порядок ключей на разных устройствах может отличаться
const canonical = (value: unknown) =>
  JSON.stringify(value, (_, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)))
      : v,
  );

export const isSame = (a: unknown, b: unknown) => canonical(a) === canonical(b);

const newer = <T extends { updatedAt?: string }>(remote: T, local: T) =>
  (local.updatedAt ?? '') > (remote.updatedAt ?? '') ? local : remote;

/** Порядок берётся из файла, иначе устройства бесконечно переставляли бы записи друг за другом */
function union<T extends { id: string }>(remote: T[], local: T[], pick: (remote: T, local: T) => T) {
  const localById = new Map(local.map((item) => [item.id, item]));
  const remoteIds = new Set(remote.map((item) => item.id));
  return [
    ...remote.map((item) => {
      const own = localById.get(item.id);
      return own ? pick(item, own) : item;
    }),
    ...local.filter((item) => !remoteIds.has(item.id)),
  ];
}

/** План берётся из последней правки, а серия — из последней тренировки: их могли менять на разных устройствах */
function mergeHabit(remote: Habit, local: Habit): Habit {
  const plan = newer(remote, local);
  const remoteDay = remote.lastCompleted ?? '';
  const localDay = local.lastCompleted ?? '';
  // При одном и том же дне меньшая серия значит, что её уже сбросил пропуск
  if (remoteDay === localDay) return { ...plan, streak: Math.min(remote.streak, local.streak) };
  const { streak, lastCompleted } = remoteDay > localDay ? remote : local;
  return { ...plan, streak, lastCompleted };
}

export function mergeState(local: SyncedState, remote: SyncedState): SyncedState {
  const resetAt = [local.resetAt ?? '', remote.resetAt ?? ''].sort()[1];
  // Записи старше сброса не должны вернуться с другого устройства
  const alive = (at = '') => at >= resetAt;
  const kept = <T extends { updatedAt?: string }>(items: T[]) =>
    items.filter((item) => alive(item.updatedAt));
  const keptSets = ({ sets }: SyncedState) => sets.filter((set) => alive(set.completedAt));

  return {
    // Разделы, которых эта версия приложения ещё не знает, остаются в файле
    ...local,
    ...remote,
    ...(resetAt && { resetAt }),
    inventory: newer(remote.inventory, local.inventory),
    habits: union(kept(remote.habits), kept(local.habits), mergeHabit),
    exercises: union(kept(remote.exercises), kept(local.exercises), (theirs, own) =>
      theirs.removed ? theirs : own,
    ),
    sets: union(keptSets(remote), keptSets(local), (theirs) => theirs).sort(
      (a, b) => Date.parse(a.completedAt) - Date.parse(b.completedAt),
    ),
  };
}
