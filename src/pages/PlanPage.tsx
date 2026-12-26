import { useState, type FormEvent } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BodyMap } from '../components/BodyMap';
import { ConfirmButton } from '../components/ConfirmButton';
import { DayPicker } from '../components/DayPicker';
import { ExerciseFilter } from '../components/ExerciseFilter';
import { ExerciseThumb } from '../components/ExerciseImage';
import { Icon } from '../components/icons';
import { RemoveExercise } from '../components/RemoveExercise';
import { targetOf, type Exercise, type Target } from '../data/exercises';
import { muscleNames, type MuscleGroup } from '../data/muscleMap';
import { dayKey } from '../lib/date';
import { plannedLoad } from '../lib/volume';
import { useApp, type Habit } from '../state';

const MAX_SETS = 10;
const MAX_REPS = 50;

const muscles = Object.entries(muscleNames) as [MuscleGroup, string][];

const musclesOf = (exercise: Exercise) =>
  exercise.muscleGroups.map((muscle) => muscleNames[muscle]).join(', ');

export function PlanPage() {
  const { state, dispatch, exercises, exerciseById } = useApp();
  const { habitId } = useParams();
  const habit = state.habits.find(({ id, removed }) => id === habitId && !removed);

  if (!habit) return <Navigate to="/settings" replace />;

  const { id, exerciseIds } = habit;
  const chosen = exerciseIds.flatMap((exerciseId) => exerciseById.get(exerciseId) ?? []);
  const available = exercises.filter((item) => !item.removed && !exerciseIds.includes(item.id));

  const load = plannedLoad(habit, exerciseById);
  const worked = (Object.entries(load) as [MuscleGroup, number][]).sort((a, b) => b[1] - a[1]);

  const setExercises = (next: string[]) =>
    dispatch({ type: 'updateHabit', id, changes: { exerciseIds: next } });

  const setTarget = (exercise: Exercise, change: Partial<Target>) =>
    dispatch({
      type: 'updateHabit',
      id,
      changes: {
        targets: { ...habit.targets, [exercise.id]: { ...targetOf(habit, exercise), ...change } },
      },
    });

  return (
    <>
      <div className="toolbar">
        <h1>Своя тренировка</h1>
        <ConfirmButton
          label="Удалить тренировку"
          className="button secondary compact"
          title="Удалить тренировку?"
          confirmLabel="Удалить"
          cancelLabel="Отмена"
          onConfirm={() => dispatch({ type: 'removeHabit', id, day: dayKey() })}
        >
          «{habit.title}» исчезнет из плана, вернуть её не получится. Записанные подходы останутся в
          отчёте.
        </ConfirmButton>
        <Link className="button compact" to="/settings">
          Готово
        </Link>
      </div>
      <div className="split">
        <div className="stack">
          <section className="card stack">
            <TitleField habit={habit} />
            <div>
              <h2>Дни</h2>
              <DayPicker habit={habit} />
            </div>
          </section>

          <section className="card">
            <h2>В тренировке</h2>
            {chosen.length === 0 && <p className="muted">Пусто. Выбери упражнения ниже.</p>}
            {worked.length > 0 && (
              <div className="planned">
                <BodyMap intensity={load} />
                <div>
                  <p className="muted">Что будет работать</p>
                  <ul className="numeric">
                    {worked.map(([muscle, share]) => (
                      <li key={muscle} className="between">
                        <span>{muscleNames[muscle]}</span>
                        <span className="muted">{Math.round(share * 100)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            <ul className="lines">
              {chosen.map((exercise) => {
                const target = targetOf(habit, exercise);
                return (
                  <li key={exercise.id}>
                    <ExerciseThumb exercise={exercise} />
                    <div className="grow">
                      <p>{exercise.name}</p>
                      <div className="fields">
                        <CountSelect
                          label="Подходы"
                          max={MAX_SETS}
                          value={target.sets}
                          onChange={(sets) => setTarget(exercise, { sets })}
                        />
                        <CountSelect
                          label="Повторения"
                          max={MAX_REPS}
                          value={target.reps}
                          onChange={(reps) => setTarget(exercise, { reps })}
                        />
                      </div>
                    </div>
                    <button
                      className="icon-button"
                      aria-label={`Убрать из тренировки: ${exercise.name}`}
                      onClick={() =>
                        setExercises(exerciseIds.filter((item) => item !== exercise.id))
                      }
                    >
                      <Icon name="remove" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <div className="stack">
          {available.length > 0 && (
            <section className="card stack">
              <h2>Добавить упражнение</h2>
              <ExerciseFilter exercises={available} collapsible>
                {(found) => (
                  <ul className="lines">
                    {found.map((exercise) => (
                      <li key={exercise.id}>
                        <ExerciseThumb exercise={exercise} />
                        <div className="grow">
                          <p>{exercise.name}</p>
                          <p className="muted">{musclesOf(exercise)}</p>
                        </div>
                        <button
                          className="icon-button accent"
                          aria-label={`Добавить в тренировку: ${exercise.name}`}
                          onClick={() => setExercises([...exerciseIds, exercise.id])}
                        >
                          <Icon name="add" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </ExerciseFilter>
            </section>
          )}

          <CustomExerciseForm onAdd={(exerciseId) => setExercises([...exerciseIds, exerciseId])} />
        </div>
      </div>
    </>
  );
}

function TitleField({ habit }: { habit: Habit }) {
  const { dispatch } = useApp();
  const [title, setTitle] = useState(habit.title);
  return (
    <label>
      Название
      <input
        maxLength={40}
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          const next = e.target.value.trim();
          if (next) dispatch({ type: 'updateHabit', id: habit.id, changes: { title: next } });
        }}
        onBlur={() => setTitle(habit.title)}
      />
    </label>
  );
}

interface CountSelectProps {
  label: string;
  max: number;
  value: number;
  onChange: (value: number) => void;
}

function CountSelect({ label, max, value, onChange }: CountSelectProps) {
  return (
    <label className="muted">
      {label}
      <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {Array.from({ length: max }, (_, i) => (
          <option key={i}>{i + 1}</option>
        ))}
      </select>
    </label>
  );
}

function CustomExerciseForm({ onAdd }: { onAdd: (id: string) => void }) {
  const { state, dispatch } = useApp();
  const own = state.exercises.filter((exercise) => !exercise.removed);
  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup>('chest');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const id = `custom-${Date.now()}`;
    dispatch({
      type: 'addExercise',
      exercise: {
        id,
        name: name.trim(),
        muscleGroups: [muscle],
        equipment: 'dumbbell',
        defaultSets: 3,
        defaultReps: 10,
        description: '',
        custom: true,
      },
    });
    onAdd(id);
    setName('');
  };

  return (
    <form className="card stack" onSubmit={submit}>
      <h2>Своё упражнение</h2>
      <label>
        Название упражнения
        <input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        Главная мышца
        <select value={muscle} onChange={(e) => setMuscle(e.target.value as MuscleGroup)}>
          {muscles.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button className="button secondary">Создать и добавить</button>
      {own.length > 0 && (
        <div>
          <h3>Уже созданные</h3>
          <ul className="lines">
            {own.map((exercise) => (
              <li key={exercise.id}>
                <div className="grow">
                  <p>{exercise.name}</p>
                  <p className="muted">{musclesOf(exercise)}</p>
                </div>
                <RemoveExercise
                  exercise={exercise}
                  label="Удалить"
                  className="button secondary compact"
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
