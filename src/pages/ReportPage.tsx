import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart } from '../components/BarChart';
import { BodyMap } from '../components/BodyMap';
import { Segmented } from '../components/Segmented';
import { Totals } from '../components/Totals';
import { addDays, dayKey, formatDay } from '../lib/date';
import { formatWeight, muscleLoad, volumeByDay } from '../lib/volume';
import { useApp } from '../state';

const ALL_TIME = 0;
const TABLE_ROWS = 20;

export function ReportPage() {
  const { state, exercises, exerciseById } = useApp();
  const { sets } = state;
  const [period, setPeriod] = useState(7);
  const [exerciseId, setExerciseId] = useState('');

  if (sets.length === 0) {
    return (
      <>
        <h1>Отчёт</h1>
        <p>Гантели скучают. Отчёт появится после первого подхода.</p>
        <Link className="button" to="/">
          Перейти к тренировке
        </Link>
      </>
    );
  }

  const from = addDays(dayKey(), 1 - period);
  const periodSets =
    period === ALL_TIME ? sets : sets.filter((set) => dayKey(set.completedAt) >= from);
  const volumes = volumeByDay(periodSets);
  const days =
    period === ALL_TIME
      ? [...volumes.keys()].sort()
      : Array.from({ length: period }, (_, i) => addDays(from, i));
  const rows = sets
    .filter((set) => !exerciseId || set.exerciseId === exerciseId)
    .slice(-TABLE_ROWS)
    .reverse();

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
        onChange={setPeriod}
      />

      {periodSets.length === 0 ? (
        <p>За этот период подходов нет. Гантели начали обрастать пылью.</p>
      ) : (
        <>
          <Totals sets={periodSets} />
          <section>
            <h2>Нагрузка на мышцы</h2>
            <p className="muted">100% у самой нагруженной группы за период.</p>
            <BodyMap intensity={muscleLoad(periodSets, exerciseById)} />
          </section>
          <section>
            <h2>Объём по дням</h2>
            <BarChart
              days={days.map((day) => ({ day, value: volumes.get(day) ?? 0 }))}
              format={formatWeight}
            />
          </section>
        </>
      )}

      <section className="stack">
        <h2>Последние подходы</h2>
        <label>
          Упражнение
          <select value={exerciseId} onChange={(e) => setExerciseId(e.target.value)}>
            <option value="">Все</option>
            {exercises.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {rows.length === 0 ? (
          <p className="muted">Это упражнение ещё ждёт своего часа.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">Дата</th>
                <th scope="col">Упражнение</th>
                <th scope="col">Подход</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((set) => (
                <tr key={set.id}>
                  <td>{formatDay(dayKey(set.completedAt))}</td>
                  <td>{exerciseById.get(set.exerciseId)?.name}</td>
                  <td className="numeric">
                    {formatWeight(set.weightKg)} × {set.reps}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
