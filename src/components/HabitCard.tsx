import { Link } from 'react-router-dom';
import { targetOf } from '../data/exercises';
import { useApp, type Habit } from '../state';

interface Props {
  habit: Habit;
  action: string;
  note?: string;
}

export function HabitCard({ habit, action, note }: Props) {
  const { exerciseById } = useApp();
  const empty = habit.exerciseIds.length === 0;
  return (
    <section className="card">
      {note && <p className="muted">{note}</p>}
      <h2>{habit.title}</h2>
      {empty && <p>Упражнений пока нет. Гантели ждут указаний.</p>}
      <ul className="lines">
        {habit.exerciseIds.map((id) => {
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
        })}
      </ul>
      <Link className="button" to={empty ? `/plan/${habit.id}` : `/workout/${habit.id}`}>
        {empty ? 'Выбрать упражнения' : action}
      </Link>
    </section>
  );
}
