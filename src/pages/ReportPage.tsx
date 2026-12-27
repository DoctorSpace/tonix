import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart } from '../components/BarChart';
import { BodyMap } from '../components/BodyMap';
import { ExerciseThumb } from '../components/ExerciseImage';
import { SetEditor } from '../components/SetEditor';
import { Segmented } from '../components/Segmented';
import { Totals } from '../components/Totals';
import { addDays, dayKey, formatDay, formatLongDay } from '../lib/date';
import { describeSets, formatWeight, groupBy, isDone, muscleLoad, totals } from '../lib/volume';
import { useApp, type WorkoutSet } from '../state';

const ALL_TIME = 0;
const DAYS_STEP = 10;

export function ReportPage() {
  const { sets, dispatch, exerciseById } = useApp();
  const [period, setPeriod] = useState(7);
  const [picked, setPicked] = useState<string>();
  const [shown, setShown] = useState(DAYS_STEP);
  const [editing, setEditing] = useState<WorkoutSet>();
  const [removedId, setRemovedId] = useState<string>();

  const undo = removedId && (
    <div key={removedId} className="undo" role="status">
      Подход удалён
      <button
        type="button"
        autoFocus
        onClick={() => {
          dispatch({ type: 'updateSet', id: removedId, changes: { removed: false } });
          setRemovedId(undefined);
        }}
      >
        Вернуть
      </button>
    </div>
  );

  if (sets.length === 0) {
    return (
      <>
        <h1>Отчёт</h1>
        <p>Гантели скучают. Отчёт появится после первого подхода.</p>
        <Link className="button" to="/">
          Перейти к тренировке
        </Link>
        {undo}
      </>
    );
  }

  const from = addDays(dayKey(), 1 - period);
  const periodSets =
    period === ALL_TIME ? sets : sets.filter((set) => dayKey(set.completedAt) >= from);
  const byDay = groupBy(periodSets, (set) => dayKey(set.completedAt));
  const trained = [...byDay.keys()].sort();
  const days =
    period === ALL_TIME ? trained : Array.from({ length: period }, (_, i) => addDays(from, i));
  const pickedSets = picked && byDay.get(picked);
  const visibleSets = pickedSets || periodSets;
  const visibleDays = pickedSets ? [picked] : trained.toReversed().slice(0, shown);

  return (
    <>
      <h1>Отчёт</h1>
      <Segmented
        legend="Период"
        options={[
          [7, 'Неделя'],
          [30, 'Месяц'],
          [ALL_TIME, 'Всё время'],
        ]}
        value={period}
        onChange={(next) => {
          setPeriod(next);
          setPicked(undefined);
          setShown(DAYS_STEP);
        }}
      />

      {periodSets.length === 0 ? (
        <p className="card">За этот период подходов нет. Гантели начали обрастать пылью.</p>
      ) : (
        <>
          <div>
            <p className="muted">За {pickedSets ? formatDay(picked) : 'весь период'}</p>
            <Totals sets={visibleSets} />
          </div>

          <div className="split">
            <section className="card stack">
              <div>
                <h2>Нагрузка на мышцы</h2>
                <p className="muted">
                  100% у самой нагруженной группы за {pickedSets ? formatDay(picked) : 'период'}.
                </p>
              </div>
              <BodyMap intensity={muscleLoad(visibleSets, exerciseById)} />
            </section>

            <div className="stack">
              <section className="card">
                <h2>Объём по дням</h2>
                <p className="muted">
                  Нажми на день, чтобы увидеть только его. Упражнения без веса в объём не входят.
                </p>
                <BarChart
                  days={days.map((day) => {
                    const daySets = byDay.get(day);
                    return {
                      day,
                      value: daySets && totals(daySets).volume,
                      label: daySets ? describeSets(daySets) : 'подходов нет',
                    };
                  })}
                  format={formatWeight}
                  selected={pickedSets && picked}
                  onSelect={setPicked}
                />
              </section>

              <section className="card">
                <div className="between">
                  <h2>Последние подходы</h2>
                  {pickedSets && (
                    <button
                      type="button"
                      className="button secondary compact"
                      onClick={() => setPicked(undefined)}
                    >
                      Весь период
                    </button>
                  )}
                </div>
                <p className="muted">Нажми на подход, чтобы исправить или удалить его.</p>
                {visibleDays.map((day) => (
                  <DaySets key={day} day={day} sets={byDay.get(day)!} onEdit={setEditing} />
                ))}
                {!pickedSets && trained.length > shown && (
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setShown(shown + DAYS_STEP)}
                  >
                    Показать ещё
                  </button>
                )}
              </section>
            </div>
          </div>
        </>
      )}
      {editing && (
        <SetEditor
          key={editing.id}
          set={editing}
          onRemove={() => {
            dispatch({ type: 'updateSet', id: editing.id, changes: { removed: true } });
            setRemovedId(editing.id);
          }}
          onClose={() => setEditing(undefined)}
        />
      )}
      {undo}
    </>
  );
}

interface DaySetsProps {
  day: string;
  sets: WorkoutSet[];
  onEdit: (set: WorkoutSet) => void;
}

function DaySets({ day, sets, onEdit }: DaySetsProps) {
  const { exerciseById } = useApp();
  return (
    <section className="day">
      <h3>{formatLongDay(day)}</h3>
      <p className="muted numeric">{describeSets(sets)}</p>
      <ul className="lines">
        {[...groupBy(sets, (set) => set.superset ?? set.exerciseId)].map(([key, group]) => {
          const rows = [...groupBy(group, (set) => set.exerciseId)].map(([id, done]) => {
            const exercise = exerciseById.get(id);
            return (
              <li key={id}>
                {exercise && <ExerciseThumb exercise={exercise} />}
                <div className="grow numeric">
                  <p>{exercise?.name ?? 'Неизвестное упражнение'}</p>
                  <p className="muted">{describeSets(done)}</p>
                  <ol className="done" aria-label="Подходы">
                    {done.map((set) => (
                      <li key={set.id}>
                        <button
                          type="button"
                          className={isDone(set) ? undefined : 'skipped'}
                          onClick={() => onEdit(set)}
                        >
                          {set.weightKg > 0 && `${formatWeight(set.weightKg)} `}
                          {isDone(set) ? `× ${set.reps}` : 'Пропущен'}
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              </li>
            );
          });
          if (!group[0].superset) return rows;
          return (
            <li key={key} className="superset">
              <p className="muted">Суперсет</p>
              <ul className="lines">{rows}</ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
