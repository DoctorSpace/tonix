import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BodyMap } from '../components/BodyMap';
import { ConfirmButton } from '../components/ConfirmButton';
import { ExerciseImage } from '../components/ExerciseImage';
import { Icon } from '../components/icons';
import { KeepAwake } from '../components/KeepAwake';
import { RestTimer } from '../components/RestTimer';
import { SetForm } from '../components/SetForm';
import { StreakDots } from '../components/StreakDots';
import { Totals } from '../components/Totals';
import { targetOf } from '../data/exercises';
import { currentStreak, dayKey } from '../lib/date';
import { blocksOf, nextInPlan } from '../lib/plan';
import { prepareSignal } from '../lib/signal';
import { formatWeight, habitSets, isDone, muscleLoad } from '../lib/volume';
import { useApp } from '../state';

const DOUBLE_TAP_MS = 700;

export function WorkoutPage() {
  const { state, dispatch, sets: allSets, exerciseById } = useApp();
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
  const sets = habitSets(habit, allSets, today);
  const plan = habit.exerciseIds.flatMap((id) => {
    const exercise = exerciseById.get(id);
    if (!exercise) return [];
    const target = targetOf(habit, exercise);
    const done = sets.filter((set) => set.exerciseId === id).length;
    return [{ exercise, target, done: Math.min(done, target.sets) }];
  });
  const total = plan.reduce((sum, { target }) => sum + target.sets, 0);
  const done = plan.reduce((sum, item) => sum + item.done, 0);
  const blocks = blocksOf(habit).map((ids) =>
    plan.filter((item) => ids.includes(item.exercise.id)),
  );
  const current = nextInPlan(blocks);
  const completed = habit.lastCompleted === today;
  const lastDone = sets.findLast(isDone);
  const lastSet = sets.at(-1);

  if (!current && sets.length === 0) return <Navigate to={`/plan/${habit.id}`} replace />;

  const finish = () => {
    dispatch({ type: 'completeHabit', id: habit.id, day: today });
    setResumed(false);
  };

  const undo = lastSet && (
    <div className="between undo-last">
      <p className="muted numeric" role="status">
        {isDone(lastSet) ? 'Записано' : 'Пропущено'}:{' '}
        {exerciseById.get(lastSet.exerciseId)?.name ?? 'упражнение'}
        {isDone(lastSet) &&
          `, ${lastSet.weightKg > 0 ? `${formatWeight(lastSet.weightKg)} ` : ''}× ${lastSet.reps}`}
      </p>
      <button
        type="button"
        className="button secondary compact"
        onClick={() => {
          dispatch({ type: 'updateSet', id: lastSet.id, changes: { removed: true } });
          setResumed(true);
        }}
      >
        Отменить
      </button>
    </div>
  );

  // Одни пропуски не засчитывают день и не продлевают серию
  if (!current && !lastDone) {
    return (
      <>
        <div>
          <h1>Все подходы пропущены</h1>
          <p className="muted">{habit.title}: день не засчитан.</p>
        </div>
        {undo}
        <Link className="button" to="/">
          Вернуться к сегодня
        </Link>
      </>
    );
  }

  // План сократили посреди тренировки: подходов не осталось, но день ещё не засчитан
  if (!current && !completed) {
    return (
      <>
        <div>
          <h1>Все подходы сделаны</h1>
          <p className="muted">{habit.title}</p>
        </div>
        <Totals sets={sets} />
        {undo}
        <button className="button" onClick={finish}>
          Закончить тренировку
        </button>
      </>
    );
  }

  // Подходы могли удалить в отчёте уже после завершения
  if (!current || (completed && !resumed && lastDone)) {
    return (
      <>
        <div>
          <h1>Тренировка записана</h1>
          <p className="muted">{habit.title}</p>
        </div>
        <div className="split">
          <div className="stack">
            <section className="card hero stack" aria-label="Итог">
              <Totals sets={sets} />
              <StreakDots streak={currentStreak(state.habits, today)} />
            </section>
            {undo}
            <Link className="button" to="/report">
              Открыть отчёт
            </Link>
            {current && (
              <button className="button secondary" onClick={() => setResumed(true)}>
                Доделать подходы
              </button>
            )}
          </div>
          <section className="card" aria-label="Нагрузка на мышцы">
            <BodyMap intensity={muscleLoad(sets, exerciseById)} />
          </section>
        </div>
      </>
    );
  }

  const { exercise, target } = current;
  const block = blocks.find((items) => items.includes(current))!;
  const superset = block.length > 1;
  // Отдых начинается после круга, внутри него упражнения идут подряд
  const midRound = block.some((item) => item.done > current.done);
  const lastWeight = allSets.findLast(
    (set) => set.exerciseId === exercise.id && isDone(set),
  )?.weightKg;

  const record = (weightKg: number, reps: number) => {
    prepareSignal();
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
        ...(superset && { superset: block.map((item) => item.exercise.id).join('+') }),
      },
    });
    if (done + 1 === total && (lastDone || reps > 0)) finish();
  };

  return (
    <>
      <KeepAwake />
      <div className="between">
        <div className="grow">
          <p className="muted numeric">
            {habit.title}: {done} из {total} подходов
          </p>
          <progress value={done} max={total} aria-label="Прогресс тренировки" />
        </div>
        {lastDone && (
          <ConfirmButton
            label="Закончить раньше"
            className="button secondary compact"
            title="Тренировка ещё не закончена"
            confirmLabel="Закончить"
            cancelLabel="Продолжить"
            onConfirm={finish}
          >
            Осталось подходов: {total - done} из {total}. Если закончить сейчас, день засчитается, а
            остальные подходы можно доделать до конца дня.
          </ConfirmButton>
        )}
      </div>
      <div>
        <h1>{exercise.name}</h1>
        <p className="numeric">
          Подход {current.done + 1} из {target.sets}, цель {target.reps} повторений
        </p>
        {superset && (
          <p className="muted">
            Суперсет: {block.map((item) => item.exercise.name).join(' + ')}.
            {midRound && ' Без отдыха, сразу после предыдущего упражнения.'}
          </p>
        )}
      </div>
      <div className="split workout">
        {!exercise.custom && (
          <div className="stack">
            <ExerciseImage exercise={exercise} />
            <div className="curtain">
              {/* На телефоне закрыто, чтобы «Записать» оставалась на экране */}
              <details open={matchMedia('(min-width: 900px)').matches}>
                <summary>
                  Как выполнять
                  <Icon name="down" />
                </summary>
                <p className="preset">{exercise.description}</p>
              </details>
            </div>
          </div>
        )}
        <div className="stack">
          <SetForm
            key={exercise.id}
            equipment={exercise.equipment}
            lastWeight={lastWeight}
            reps={target.reps}
            onSubmit={record}
          />
          <button type="button" className="button secondary" onClick={() => record(0, 0)}>
            Пропустить подход
          </button>
          {undo}
          {lastDone && !midRound && <RestTimer since={lastDone.completedAt} />}
        </div>
      </div>
    </>
  );
}
