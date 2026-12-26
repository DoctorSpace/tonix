import { ExerciseFilter } from '../components/ExerciseFilter';
import { ExerciseImage } from '../components/ExerciseImage';
import { MuscleInfo } from '../components/MuscleInfo';
import { RemoveExercise } from '../components/RemoveExercise';
import { muscleNames } from '../data/muscleMap';
import { useApp } from '../state';

export function ExercisesPage() {
  const { exercises } = useApp();

  return (
    <>
      <h1>Упражнения</h1>
      <div className="catalog stack">
        <ExerciseFilter exercises={exercises.filter((exercise) => !exercise.removed)}>
          {(found) => (
            <div className="cards">
              {found.map((exercise) => (
                <article key={exercise.id} className="card stack">
                  <div className="between">
                    <div>
                      <h2>{exercise.name}</h2>
                      <p className="muted">
                        {exercise.muscleGroups.map((muscle) => muscleNames[muscle]).join(', ')}
                      </p>
                    </div>
                    <MuscleInfo exercise={exercise} />
                  </div>
                  <ExerciseImage exercise={exercise} />
                  {exercise.description && <p>{exercise.description}</p>}
                  {exercise.custom && (
                    <RemoveExercise
                      exercise={exercise}
                      label="Удалить упражнение"
                      className="button secondary"
                    />
                  )}
                </article>
              ))}
            </div>
          )}
        </ExerciseFilter>
      </div>
    </>
  );
}
