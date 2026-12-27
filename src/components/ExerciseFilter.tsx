import { useState, type ReactNode } from 'react';
import { exerciseTypes, isOfType, type Exercise, type ExerciseType } from '../data/exercises';
import { muscleNames, type MuscleGroup } from '../data/muscleMap';
import { plural } from '../lib/volume';
import { BodyMap } from './BodyMap';
import { Icon } from './icons';
import { Segmented } from './Segmented';

const types = Object.entries(exerciseTypes) as [ExerciseType, string][];

interface Filter {
  query: string;
  type: ExerciseType | '';
  muscle?: MuscleGroup;
}

const empty: Filter = { query: '', type: '' };
let remembered = empty;

const plain = (text: string) => text.trim().toLowerCase().replaceAll('ё', 'е');

interface Props {
  exercises: Exercise[];
  /** Фигура спрятана под шторку */
  collapsible?: boolean;
  /** Фильтр не сбрасывается, когда уходишь со страницы и возвращаешься */
  remember?: boolean;
  children: (found: Exercise[]) => ReactNode;
}

export function ExerciseFilter({ exercises, collapsible, remember, children }: Props) {
  const [filter, setFilter] = useState(remember ? remembered : empty);
  const { query, type, muscle } = filter;
  const change = (next: Filter) => {
    if (remember) remembered = next;
    setFilter(next);
  };

  const found = exercises.filter(
    (exercise) =>
      plain(exercise.name).includes(plain(query)) &&
      (!type || isOfType(exercise, type)) &&
      (!muscle || exercise.muscleGroups.includes(muscle)),
  );

  const label = muscle
    ? `${muscleNames[muscle]}: ${found.length} ${plural(found.length, 'упражнение', 'упражнения', 'упражнений')}`
    : 'Группа мышц';
  const reset = muscle && (
    <button
      type="button"
      className="button secondary compact"
      onClick={() => change({ ...filter, muscle: undefined })}
    >
      Все мышцы
    </button>
  );
  const body = (
    <BodyMap
      intensity={muscle ? { [muscle]: 1 } : {}}
      onSelect={(next) => change({ ...filter, muscle: next === muscle ? undefined : next })}
    />
  );

  return (
    <>
      <label>
        Поиск по названию
        <input
          type="search"
          value={query}
          onChange={(e) => change({ ...filter, query: e.target.value })}
        />
      </label>
      <Segmented
        legend="Тип"
        options={[['', 'Все'], ...types]}
        value={type}
        onChange={(next) => change({ ...filter, type: next })}
      />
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
      {found.length > 0 ? (
        children(found)
      ) : (
        <div className="stack">
          <p className="muted">Таких упражнений нет.</p>
          <button type="button" className="button secondary" onClick={() => change(empty)}>
            Сбросить фильтр
          </button>
        </div>
      )}
    </>
  );
}
