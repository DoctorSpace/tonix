import { useState, type FormEvent } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { BodyMap } from '../components/BodyMap';
import { ConfirmButton } from '../components/ConfirmButton';
import { DayPicker } from '../components/DayPicker';
import { DragHandle } from '../components/DragHandle';
import { ExerciseFilter } from '../components/ExerciseFilter';
import { ExerciseThumb } from '../components/ExerciseImage';
import { Icon } from '../components/icons';
import { RemoveExercise } from '../components/RemoveExercise';
import { Segmented } from '../components/Segmented';
import { targetOf, type Exercise, type Target } from '../data/exercises';
import { muscleNames, type MuscleGroup } from '../data/muscleMap';
import { dayKey } from '../lib/date';
import { blocksOf, joinBlocks, move, planOf } from '../lib/plan';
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
  /** Отмеченные для суперсета, вне режима выбора — undefined */
  const [picking, setPicking] = useState<string[]>();
  const habit = state.habits.find(({ id, removed }) => id === habitId && !removed);

  if (!habit) return <Navigate to="/plan" replace />;

  const { id, exerciseIds } = habit;
  const chosen = exerciseIds.flatMap((exerciseId) => exerciseById.get(exerciseId) ?? []);
  const available = exercises.filter((item) => !item.removed && !exerciseIds.includes(item.id));

  const load = plannedLoad(habit, exerciseById);
  const worked = (Object.entries(load) as [MuscleGroup, number][]).sort((a, b) => b[1] - a[1]);

  const blocks = blocksOf(habit);
  const picked = exerciseIds.filter((item) => picking?.includes(item));

  const withTarget = (ids: string[], change: Partial<Target>) => ({
    ...habit.targets,
    ...Object.fromEntries(
      chosen
        .filter((exercise) => ids.includes(exercise.id))
        .map((exercise) => [exercise.id, { ...targetOf(habit, exercise), ...change }]),
    ),
  });

  const setTarget = (ids: string[], change: Partial<Target>) =>
    dispatch({ type: 'updateHabit', id, changes: { targets: withTarget(ids, change) } });

  const setBlocks = (next: string[][], targets = habit.targets) =>
    dispatch({ type: 'updateHabit', id, changes: { ...planOf(next), targets } });

  const add = (exerciseId: string) => setBlocks([...blocks, [exerciseId]]);

  // Подходы у суперсета общие, поэтому берём наибольшее число
  const unite = () => {
    const sets = Math.max(
      ...chosen
        .filter((exercise) => picked.includes(exercise.id))
        .map((exercise) => targetOf(habit, exercise).sets),
    );
    setBlocks(joinBlocks(blocks, picked), withTarget(picked, { sets }));
    setPicking(undefined);
  };

  const row = (exerciseId: string, blockIndex: number) => {
    const exercise = exerciseById.get(exerciseId);
    if (!exercise) return null;
    const target = targetOf(habit, exercise);
    const block = blocks[blockIndex];
    const superset = block.length > 1;
    const index = superset ? block.indexOf(exerciseId) : blockIndex;
    const reorder = (from: number, to: number) =>
      setBlocks(superset ? blocks.with(blockIndex, move(block, from, to)) : move(blocks, from, to));
    return (
      <li key={exerciseId} data-index={index}>
        <ExerciseThumb exercise={exercise} />
        <div className="grow">
          <p>{exercise.name}</p>
          <div className="fields">
            {!superset && (
              <CountSelect
                label="Подходы"
                max={MAX_SETS}
                value={target.sets}
                onChange={(sets) => setTarget([exerciseId], { sets })}
              />
            )}
            <CountSelect
              label="Повторения"
              max={MAX_REPS}
              value={target.reps}
              onChange={(reps) => setTarget([exerciseId], { reps })}
            />
          </div>
        </div>
        {picking ? (
          <input
            type="checkbox"
            className="pick"
            aria-label={`В суперсет: ${exercise.name}`}
            checked={picking.includes(exerciseId)}
            onChange={(e) =>
              setPicking(
                e.target.checked
                  ? [...picking, exerciseId]
                  : picking.filter((item) => item !== exerciseId),
              )
            }
          />
        ) : (
          <button
            className="icon-button"
            aria-label={`Убрать из тренировки: ${exercise.name}`}
            onClick={() =>
              setBlocks(blocks.map((ids) => ids.filter((item) => item !== exerciseId)))
            }
          >
            <Icon name="remove" />
          </button>
        )}
        <OrderTools
          name={exercise.name}
          index={index}
          count={superset ? block.length : blocks.length}
          draggable={!picking}
          onMove={reorder}
        />
      </li>
    );
  };

  return (
    <>
      <div className="toolbar">
        <h1>Своя тренировка</h1>
        <ConfirmButton
          label="Удалить тренировку"
          className="button secondary danger compact"
          title="Удалить тренировку?"
          confirmLabel="Удалить"
          cancelLabel="Отмена"
          danger
          onConfirm={() => dispatch({ type: 'removeHabit', id, day: dayKey() })}
        >
          «{habit.title}» исчезнет из плана, вернуть её не получится. Записанные подходы останутся в
          отчёте.
        </ConfirmButton>
        <Link className="button compact" to="/plan">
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
            <div className="between">
              <h2>В тренировке</h2>
              {chosen.length > 1 && (
                <button
                  type="button"
                  className="button secondary compact"
                  onClick={() => setPicking(picking ? undefined : [])}
                >
                  {picking ? 'Отмена' : 'Собрать суперсет'}
                </button>
              )}
            </div>
            {picking && (
              <p className="muted">
                Отметь два упражнения или больше: их подходы будут чередоваться без отдыха.
              </p>
            )}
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
              {blocks.map((ids, index) => {
                if (ids.length === 1) return row(ids[0], index);
                const first = exerciseById.get(ids[0]);
                return (
                  <li key={ids.toSorted().join('+')} className="superset" data-index={index}>
                    <div className="between">
                      <h3 className="grow">Суперсет</h3>
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() =>
                          setBlocks(blocks.toSpliced(index, 1, ...ids.map((item) => [item])))
                        }
                      >
                        Разделить
                      </button>
                    </div>
                    <OrderTools
                      name="суперсет"
                      index={index}
                      count={blocks.length}
                      draggable={!picking}
                      onMove={(from, to) => setBlocks(move(blocks, from, to))}
                    />
                    {first && (
                      <CountSelect
                        label="Подходы суперсета"
                        max={MAX_SETS}
                        value={targetOf(habit, first).sets}
                        onChange={(sets) => setTarget(ids, { sets })}
                      />
                    )}
                    <ul className="lines">{ids.map((exerciseId) => row(exerciseId, index))}</ul>
                  </li>
                );
              })}
            </ul>
            {picking && (
              <button type="button" className="button" disabled={picked.length < 2} onClick={unite}>
                Объединить в суперсет
              </button>
            )}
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
                          onClick={() => add(exercise.id)}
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

          <CustomExerciseForm onAdd={add} />
        </div>
      </div>
    </>
  );
}

interface OrderToolsProps {
  name: string;
  index: number;
  count: number;
  draggable: boolean;
  onMove: (from: number, to: number) => void;
}

function OrderTools({ name, index, count, draggable, onMove }: OrderToolsProps) {
  if (count === 1) return null;
  const button = (step: -1 | 1, label: string) => (
    <button
      type="button"
      className="icon-button"
      aria-label={`${label}: ${name}`}
      disabled={index + step < 0 || index + step >= count}
      onClick={(e) => {
        const { currentTarget } = e;
        onMove(index, index + step);
        // При перестановке строки браузер снимает фокус с кнопки
        setTimeout(() => currentTarget.focus());
      }}
    >
      <Icon name={step === -1 ? 'up' : 'down'} />
    </button>
  );
  return (
    <div className="tools">
      {button(-1, 'Выше')}
      {button(1, 'Ниже')}
      {draggable && <DragHandle onMove={onMove} />}
    </div>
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
  const [equipment, setEquipment] = useState<Exercise['equipment']>('dumbbell');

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
        equipment,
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
      <Segmented
        legend="С чем делать"
        options={[
          ['dumbbell', 'Гантели'],
          ['kettlebell', 'Гиря'],
          ['bodyweight', 'Без веса'],
        ]}
        value={equipment}
        onChange={setEquipment}
      />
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
                  className="button secondary danger compact"
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
