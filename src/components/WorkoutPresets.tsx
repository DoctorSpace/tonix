import { useNavigate } from 'react-router-dom';
import { workoutPresets, type WorkoutPreset } from '../data/workouts';
import { useApp } from '../state';
import { Icon } from './icons';
import { WorkoutInfo } from './WorkoutInfo';

export function WorkoutPresets() {
  const { dispatch, exerciseById } = useApp();
  const navigate = useNavigate();

  const add = (workout: WorkoutPreset) => {
    const id = `habit-${Date.now()}`;
    dispatch({ type: 'addHabit', id, workout });
    navigate(`/plan/${id}`);
  };

  return (
    <section className="card stack">
      <h2 className="title">
        <Icon name="exercises" />
        Готовые тренировки
      </h2>
      <div className="curtain">
        {workoutPresets.map((workout) => (
          <div key={workout.title} className="preset-row">
            <details>
              <summary>
                {workout.title}
                <Icon name="down" />
              </summary>
              <div className="preset">
                <ul className="lines">
                  {workout.exerciseIds.map((id) => {
                    const exercise = exerciseById.get(id)!;
                    return (
                      <li key={id}>
                        <span>{exercise.name}</span>
                        <span className="muted numeric">
                          {exercise.defaultSets} × {exercise.defaultReps}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  className="button secondary"
                  aria-label={`Добавить тренировку: ${workout.title}`}
                  onClick={() => add(workout)}
                >
                  Добавить тренировку
                </button>
              </div>
            </details>
            <WorkoutInfo
              workout={workout}
              trigger={
                <span className="icon-button">
                  <Icon name="info" />
                </span>
              }
            />
          </div>
        ))}
      </div>
    </section>
  );
}
