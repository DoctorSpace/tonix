import { ExerciseImage } from '../components/ExerciseImage';
import { muscleNames } from '../data/muscleMap';
import { useApp } from '../state';

export function ExercisesPage() {
  const { dispatch, exercises } = useApp();

  const remove = (id: string, name: string) => {
    if (confirm(`Удалить «${name}»? Упражнение исчезнет из тренировок, подходы останутся в отчёте.`)) {
      dispatch({ type: 'removeExercise', id });
    }
  };

  return (
    <>
      <h1>Упражнения</h1>
      {exercises
        .filter((exercise) => !exercise.removed)
        .map((exercise) => (
          <article key={exercise.id} className="card stack">
            <div>
              <h2>{exercise.name}</h2>
              <p className="muted">
                {exercise.muscleGroups.map((muscle) => muscleNames[muscle]).join(', ')}
              </p>
            </div>
            <ExerciseImage exercise={exercise} />
            {exercise.description && <p>{exercise.description}</p>}
            {exercise.custom && (
              <button
                className="button secondary"
                onClick={() => remove(exercise.id, exercise.name)}
              >
                Удалить упражнение
              </button>
            )}
          </article>
        ))}
      <p className="muted">
        Рисунки: <a href="https://github.com/everkinetic/data">Everkinetic</a>, лицензия{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ru">CC BY-SA 4.0</a>, белый фон
        убран. Жим стоя:{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Dumbbell_shoulder_press_1.svg">
          Wikimedia Commons
        </a>
        , <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.ru">CC BY-SA 3.0</a>.
      </p>
    </>
  );
}
