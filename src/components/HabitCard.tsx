import { Link } from 'react-router-dom';
import { targetOf } from '../data/exercises';
import { blocksOf } from '../lib/plan';
import { plannedLoad } from '../lib/volume';
import { useApp, type Habit } from '../state';
import { BodyMap } from './BodyMap';

interface Props {
  habit: Habit;
  action: string;
  note: string;
  /** Ждёт сегодня: карточка становится главной на экране */
  active?: boolean;
}

export function HabitCard({ habit, action, note, active }: Props) {
  const { exerciseById } = useApp();
  const empty = habit.exerciseIds.length === 0;
  return (
    <section className={active ? 'card hero habit' : 'card habit'}>
      <div className="stack">
        <div>
          <h2>{habit.title}</h2>
          <p className="muted">{note}</p>
        </div>
        {empty && <p>Упражнений пока нет. Гантели ждут указаний.</p>}
        <ul className="lines">
          {blocksOf(habit).map((ids) => {
            const rows = ids.map((id) => {
              const exercise = exerciseById.get(id);
              if (!exercise) return null;
              const { sets, reps } = targetOf(habit, exercise);
              return (
                <li key={id}>
                  <span>{exercise.name}</span>
                  <span className="muted numeric">
                    {sets} × {reps}
                  </span>
                </li>
              );
            });
            if (ids.length === 1) return rows;
            return (
              <li key={ids.join('+')} className="superset">
                <p className="muted">Суперсет</p>
                <ul className="lines">{rows}</ul>
              </li>
            );
          })}
        </ul>
        <Link className="button" to={empty ? `/plan/${habit.id}` : `/workout/${habit.id}`}>
          {empty ? 'Выбрать упражнения' : action}
        </Link>
      </div>
      {!empty && <BodyMap intensity={plannedLoad(habit, exerciseById)} />}
    </section>
  );
}
