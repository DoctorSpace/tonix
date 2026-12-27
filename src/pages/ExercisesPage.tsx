import { ExerciseFilter } from '../components/ExerciseFilter';
import { ExerciseImage, ExercisePicture } from '../components/ExerciseImage';
import { Icon } from '../components/icons';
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
        <ExerciseFilter exercises={exercises.filter((exercise) => !exercise.removed)} remember>
          {(found) => (
            <div className="curtain">
              {found.map((exercise) => (
                <div key={exercise.id} className="preset-row">
                  <details>
                    <summary>
                      <ExercisePicture exercise={exercise} />
                      <div className="grow">
                        <h2>{exercise.name}</h2>
                        <p className="muted">
                          {exercise.muscleGroups.map((muscle) => muscleNames[muscle]).join(', ')}
                        </p>
                      </div>
                      <Icon name="down" />
                    </summary>
                    <div className="preset stack">
                      <ExerciseImage exercise={exercise} />
                      {exercise.description && <p>{exercise.description}</p>}
                      {exercise.custom && (
                        <RemoveExercise
                          exercise={exercise}
                          label="Удалить упражнение"
                          className="button secondary danger"
                        />
                      )}
                    </div>
                  </details>
                  <MuscleInfo
                    exercise={exercise}
                    trigger={
                      <span className="icon-button">
                        <Icon name="info" />
                      </span>
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </ExerciseFilter>
      </div>
    </>
  );
}
