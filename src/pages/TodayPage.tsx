import { Link } from 'react-router-dom';
import { HabitCard } from '../components/HabitCard';
import { StreakDots } from '../components/StreakDots';
import { Totals } from '../components/Totals';
import { addDays, currentStreak, dayKey, isScheduled, parseDay } from '../lib/date';
import { habitSets } from '../lib/volume';
import { useApp } from '../state';

const longDay = (key: string) =>
  parseDay(key).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

export function TodayPage() {
  const { habits: allHabits, sets } = useApp().state;
  const habits = allHabits.filter((habit) => !habit.removed);
  const today = dayKey();
  const todaySets = sets.filter((set) => dayKey(set.completedAt) === today);
  const planned = habits.filter((habit) => isScheduled(habit, today) || habit.lastCompleted === today);

  const nextDay = [1, 2, 3, 4, 5, 6, 7]
    .map((n) => addDays(today, n))
    .find((day) => habits.some((habit) => isScheduled(habit, day)));
  const next = nextDay && habits.find((habit) => isScheduled(habit, nextDay));

  return (
    <>
      <h1>{longDay(today)}</h1>
      <StreakDots streak={currentStreak(allHabits, today)} />

      {planned.map((habit) => {
        const started = habitSets(habit, sets, today).length > 0;
        const done = habit.lastCompleted === today;
        return (
          <HabitCard
            key={habit.id}
            habit={habit}
            note={done ? 'Сделано' : 'Привычка на сегодня'}
            action={done ? 'Посмотреть итог' : started ? 'Продолжить' : 'Начать'}
          />
        );
      })}

      {planned.length === 0 &&
        (next ? (
          <>
            <p>Сегодня отдых. Гантели скучают, но потерпят.</p>
            <HabitCard habit={next} note={`Дальше: ${longDay(nextDay)}`} action="Начать сейчас" />
          </>
        ) : (
          <>
            <p>В плане ни одного дня. Гантели подозревают отпуск.</p>
            <Link className="button" to="/settings">
              Выбрать дни тренировок
            </Link>
          </>
        ))}

      <section>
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
