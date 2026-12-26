import type { Habit } from '../state';

/** Локальный календарный день в виде YYYY-MM-DD: такие строки можно сравнивать */
export function dayKey(date: Date | string = new Date()) {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDay(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(key: string, days: number) {
  const date = parseDay(key);
  date.setDate(date.getDate() + days);
  return dayKey(date);
}

/** Понедельник прошлой недели */
export const lastMonday = (today: string) =>
  addDays(today, -7 - ((parseDay(today).getDay() + 6) % 7));

export const formatDay = (key: string) =>
  parseDay(key).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

export const formatLongDay = (key: string) =>
  parseDay(key).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

export const isScheduled = (habit: Habit, day: string) =>
  habit.schedule.includes(parseDay(day).getDay());

function lastDone(habits: Habit[]) {
  return habits.reduce<Habit | undefined>(
    (last, habit) => ((habit.lastCompleted ?? '') > (last?.lastCompleted ?? '') ? habit : last),
    undefined,
  );
}

/** Серия общая для всей программы: её рвёт пропущенный день по расписанию, но не день отдыха */
export function currentStreak(habits: Habit[], today: string) {
  const last = lastDone(habits);
  if (!last?.lastCompleted) return 0;
  for (let day = addDays(last.lastCompleted, 1); day < today; day = addDays(day, 1)) {
    if (habits.some((habit) => isScheduled(habit, day) && day >= (habit.scheduledSince ?? ''))) {
      return 0;
    }
  }
  return last.streak;
}

/** Новый план действует с сегодняшнего дня: не рвёт текущую серию и не возвращает потерянную */
export function changeSchedule(habits: Habit[], id: string, schedule: number[], today: string) {
  const lost = currentStreak(habits, today) === 0;
  return habits.map((habit) => ({
    ...habit,
    ...(lost && { streak: 0 }),
    ...(habit.id === id && { schedule, scheduledSince: today }),
  }));
}

export function streakAfterWorkout(habits: Habit[], today: string) {
  const streak = currentStreak(habits, today);
  return lastDone(habits)?.lastCompleted === today ? streak : streak + 1;
}

export const removeHabit = (habits: Habit[], id: string, today: string) =>
  changeSchedule(habits, id, [], today).map((habit) =>
    habit.id === id ? { ...habit, removed: true } : habit,
  );
