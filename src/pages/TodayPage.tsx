import { Link } from 'react-router-dom';
import { HabitCard } from '../components/HabitCard';
import { LoadHint } from '../components/LoadHint';
import { StreakDots } from '../components/StreakDots';
import { Totals } from '../components/Totals';
import { addDays, currentStreak, dayKey, formatLongDay, isScheduled } from '../lib/date';
import { habitSets, isDone } from '../lib/volume';
import { useApp } from '../state';

export function TodayPage() {
  const { state, sets } = useApp();
  const allHabits = state.habits;
  const habits = allHabits.filter((habit) => !habit.removed);
  const today = dayKey();
  const todaySets = sets.filter((set) => isDone(set) && dayKey(set.completedAt) === today);
  const planned = habits.filter((habit) => isScheduled(habit, today) || habit.lastCompleted === today);

  const nextDay = [1, 2, 3, 4, 5, 6, 7]
    .map((n) => addDays(today, n))
    .find((day) => habits.some((habit) => isScheduled(habit, day)));
  const next = nextDay && habits.find((habit) => isScheduled(habit, nextDay));

  return (
    <>
      <div className="top stack">
        <h1>{formatLongDay(today)}</h1>
        <StreakDots streak={currentStreak(allHabits, today)} />
      </div>

      <LoadHint />

      {planned.map((habit) => {
        const started = habitSets(habit, sets, today).length > 0;
        const done = habit.lastCompleted === today;
        return (
          <HabitCard
            key={habit.id}
            habit={habit}
            active={!done}
            note={done ? 'Сделано' : 'Привычка на сегодня'}
            action={done ? 'Посмотреть итог' : started ? 'Продолжить' : 'Начать'}
          />
        );
      })}

      {planned.length === 0 &&
        (next ? (
          <>
            <p>Сегодня отдых. Гантели скучают, но потерпят.</p>
            <HabitCard habit={next} note={`Дальше: ${formatLongDay(nextDay)}`} action="Начать сейчас" />
          </>
        ) : (
          <>
            <p>В плане ни одного дня. Гантели подозревают отпуск.</p>
            <Link className="button" to="/plan">
              Выбрать дни тренировок
            </Link>
          </>
        ))}

      <section className="stack">
        <h2>Сегодня</h2>
        {todaySets.length > 0 ? (
          <Totals sets={todaySets} />
        ) : (
          <p className="muted">Пока ни одного подхода.</p>
        )}
      </section>
    </>
  );
}
