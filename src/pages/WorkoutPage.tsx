import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BodyMap } from '../components/BodyMap';
import { ExerciseImage } from '../components/ExerciseImage';
import { RestTimer } from '../components/RestTimer';
import { SetForm } from '../components/SetForm';
import { StreakDots } from '../components/StreakDots';
import { Totals } from '../components/Totals';
import { targetOf } from '../data/exercises';
import { currentStreak, dayKey } from '../lib/date';
import { habitSets, muscleLoad } from '../lib/volume';
import { useApp } from '../state';

const DOUBLE_TAP_MS = 700;

export function WorkoutPage() {
  const { state, dispatch, exerciseById } = useApp();
  const { habitId } = useParams();
  const [resumed, setResumed] = useState(false);
  const habit = state.habits.find(({ id, removed }) => id === habitId && !removed);

  if (!habit) {
    return (
      <>
        <h1>Такой тренировки нет</h1>
        <Link className="button" to="/">
          Вернуться к сегодня
        </Link>
      </>
    );
  }

  // shortcut: тренировка через полночь начнётся с первого подхода, понадобится — хранить начало тренировки
  const today = dayKey();
  const sets = habitSets(habit, state.sets, today);
  const plan = habit.exerciseIds.flatMap((id) => {
    const exercise = exerciseById.get(id);
    if (!exercise) return [];
    const target = targetOf(habit, exercise);
    const done = sets.filter((set) => set.exerciseId === id).length;
    return [{ exercise, target, done: Math.min(done, target.sets) }];
  });
  const total = plan.reduce((sum, { target }) => sum + target.sets, 0);
  const done = plan.reduce((sum, item) => sum + item.done, 0);
  const current = plan.find((item) => item.done < item.target.sets);
  const completed = habit.lastCompleted === today;

  if (!current && sets.length === 0) return <Navigate to={`/plan/${habit.id}`} replace />;

  const finish = () => {
    dispatch({ type: 'completeHabit', id: habit.id, day: today });
    setResumed(false);
  };

  // План сократили посреди тренировки: подходов не осталось, но день ещё не засчитан
  if (!current && !completed) {
    return (
      <>
        <p className="muted">{habit.title}</p>
        <h1>Все подходы сделаны</h1>
        <Totals sets={sets} />
        <button className="button" onClick={finish}>
          Закончить тренировку
        </button>
      </>
    );
  }

  if (!current || (completed && !resumed)) {
    return (
      <>
        <p className="muted">{habit.title}</p>
        <h1>Тренировка записана</h1>
        <Totals sets={sets} />
        <StreakDots streak={currentStreak(state.habits, today)} />
        <BodyMap intensity={muscleLoad(sets, exerciseById)} />
        <Link className="button" to="/report">
          Открыть отчёт
        </Link>
        {current && (
          <button className="button secondary" onClick={() => setResumed(true)}>
            Доделать подходы
          </button>
        )}
      </>
    );
  }

  const { exercise, target } = current;
  const lastSet = sets.at(-1);
  const lastWeight = state.sets.findLast((set) => set.exerciseId === exercise.id)?.weightKg;

  const record = (weightKg: number, reps: number) => {
    const now = new Date();
    // Двойное касание не должно записать два подхода
    if (lastSet && now.getTime() - Date.parse(lastSet.completedAt) < DOUBLE_TAP_MS) return;
    const completedAt = now.toISOString();
    dispatch({
      type: 'addSet',
      set: {
        id: `${exercise.id}-${completedAt}`,
        exerciseId: exercise.id,
        habitId: habit.id,
        weightKg,
        reps,
        completedAt,
      },
    });
    if (done + 1 === total) finish();
  };

  return (
    <>
      <div>
        <p className="muted numeric">
          {habit.title}: {done} из {total} подходов
        </p>
        <progress value={done} max={total} aria-label="Прогресс тренировки" />
      </div>
      <div>
        <h1>{exercise.name}</h1>
        <p className="numeric">
          Подход {current.done + 1} из {target.sets}, цель {target.reps} повторений
        </p>
      </div>
      <ExerciseImage exercise={exercise} />
      <SetForm
        key={exercise.id}
        weightKg={lastWeight ?? state.inventory.dumbbells[0]}
        reps={target.reps}
        onSubmit={record}
      />
      {lastSet && <RestTimer since={lastSet.completedAt} />}
      {lastSet && (
        <button className="button secondary" onClick={finish}>
          Закончить раньше
        </button>
      )}
    </>
  );
}
