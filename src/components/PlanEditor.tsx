import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../state';
import { DayPicker } from './DayPicker';
import { Icon } from './icons';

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
        План тренировок
      </h2>
      {state.habits
        .filter((habit) => !habit.removed)
        .map((habit) => (
          <div key={habit.id} className="plan-item">
            <div className="between">
              <h3>{habit.title}</h3>
              <Link to={`/plan/${habit.id}`} aria-label={`Изменить: ${habit.title}`}>
                Изменить
              </Link>
            </div>
            <p className="muted">
              {habit.exerciseIds.map((id) => exerciseById.get(id)?.name).join(', ') ||
                'Упражнений пока нет'}
            </p>
            <DayPicker habit={habit} />
          </div>
        ))}
      <button className="button" onClick={create}>
        Новая тренировка
      </button>
    </section>
  );
}
