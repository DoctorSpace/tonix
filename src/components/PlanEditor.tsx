import { Link, useNavigate } from 'react-router-dom';
import { muscleNames, type MuscleGroup } from '../data/muscleMap';
import { plannedLoad } from '../lib/volume';
import { useApp } from '../state';
import { BodyMap } from './BodyMap';
import { DayPicker } from './DayPicker';
import { Icon } from './icons';
import { Info } from './Info';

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
        .map((habit) => {
          const load = plannedLoad(habit, exerciseById);
          const muscles = (Object.keys(load) as MuscleGroup[]).sort((a, b) => load[b]! - load[a]!);
          return (
            <div key={habit.id} className="plan-item">
              <div className="between">
                <h3 className="grow">{habit.title}</h3>
                <Link to={`/plan/${habit.id}`} aria-label={`Изменить: ${habit.title}`}>
                  Изменить
                </Link>
                {muscles.length > 0 && (
                  <Info label={`Какие мышцы работают: ${habit.title}`}>
                    <BodyMap intensity={load} />
                    <p className="muted">
                      {muscles.map((muscle) => muscleNames[muscle]).join(', ')}
                    </p>
                  </Info>
                )}
              </div>
              <p className="muted">
                {habit.exerciseIds.flatMap((id) => exerciseById.get(id)?.name ?? []).join(', ') ||
                  'Упражнений пока нет'}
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
