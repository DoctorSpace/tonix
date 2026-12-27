import { Link, useNavigate } from 'react-router-dom';
import { blocksOf } from '../lib/plan';
import { useApp } from '../state';
import { DayPicker } from './DayPicker';
import { Icon } from './icons';
import { WorkoutInfo } from './WorkoutInfo';

export function PlanEditor() {
  const { state, dispatch, exerciseById } = useApp();
  const navigate = useNavigate();

  const create = () => {
    const id = `habit-${Date.now()}`;
    dispatch({ type: 'addHabit', id });
    navigate(`/plan/${id}`);
  };

  return (
    <section className="card stack">
      <h2 className="title">
        <Icon name="today" />
        Мои тренировки
      </h2>
      {state.habits
        .filter((habit) => !habit.removed)
        .map((habit) => {
          return (
            <div key={habit.id} className="plan-item">
              <div className="between">
                <h3 className="grow">{habit.title}</h3>
                <Link to={`/plan/${habit.id}`} aria-label={`Изменить: ${habit.title}`}>
                  Изменить
                </Link>
                <WorkoutInfo workout={habit} />
              </div>
              <p className="muted">
                {blocksOf(habit)
                  .map((ids) => ids.flatMap((id) => exerciseById.get(id)?.name ?? []).join(' + '))
                  .join(', ') || 'Упражнений пока нет'}
              </p>
              <DayPicker habit={habit} />
            </div>
          );
        })}
      <button className="button secondary" onClick={create}>
        Новая тренировка
      </button>
    </section>
  );
}
