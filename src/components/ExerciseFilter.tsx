import { useState, type ReactNode } from 'react';
import { exerciseTypes, isOfType, type Exercise, type ExerciseType } from '../data/exercises';
import { muscleNames, type MuscleGroup } from '../data/muscleMap';
import { plural } from '../lib/volume';
import { BodyMap } from './BodyMap';
import { Icon } from './icons';
import { Segmented } from './Segmented';

const types = Object.entries(exerciseTypes) as [ExerciseType, string][];

interface Props {
  exercises: Exercise[];
  /** Фигура спрятана под шторку */
  collapsible?: boolean;
  children: (found: Exercise[]) => ReactNode;
}

export function ExerciseFilter({ exercises, collapsible, children }: Props) {
  const [type, setType] = useState<ExerciseType | ''>('');
  const [muscle, setMuscle] = useState<MuscleGroup>();
  const found = exercises.filter(
    (exercise) =>
      (!type || isOfType(exercise, type)) && (!muscle || exercise.muscleGroups.includes(muscle)),
  );

  const label = muscle
    ? `${muscleNames[muscle]}: ${found.length} ${plural(found.length, 'упражнение', 'упражнения', 'упражнений')}`
    : 'Группа мышц';
  const reset = muscle && (
    <button type="button" className="button secondary compact" onClick={() => setMuscle(undefined)}>
      Все мышцы
    </button>
  );
  const body = (
    <BodyMap
      intensity={muscle ? { [muscle]: 1 } : {}}
      onSelect={(next) => setMuscle(next === muscle ? undefined : next)}
    />
  );

  return (
    <>
      <Segmented legend="Тип" options={[['', 'Все'], ...types]} value={type} onChange={setType} />
      {collapsible ? (
        <div className="curtain">
          <details>
            <summary>
              <span role="status">{label}</span>
              <Icon name="down" />
            </summary>
            {body}
          </details>
          {reset}
        </div>
      ) : (
        <div className="muscle-filter">
          <div className="between">
            <p role="status">{label}</p>
            {reset}
          </div>
          {body}
        </div>
      )}
      {found.length > 0 ? children(found) : <p className="muted">Таких упражнений нет.</p>}
    </>
  );
}
