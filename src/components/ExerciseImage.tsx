import type { Exercise } from '../data/exercises';
import { Icon } from './icons';
import { MuscleInfo } from './MuscleInfo';

const source = ({ id, picture = id }: Exercise, phase: 1 | 2) =>
  `./exercises/${picture}-${phase}.svg`;

export function ExerciseImage({ exercise }: { exercise: Exercise }) {
  if (exercise.custom) return null;
  return (
    <figure>
      <div className="pictures">
        <img src={source(exercise, 1)} alt={`${exercise.name}: начало движения`} loading="lazy" />
        <img src={source(exercise, 2)} alt={`${exercise.name}: конец движения`} loading="lazy" />
      </div>
      {exercise.pictureNote && <figcaption className="muted">{exercise.pictureNote}</figcaption>}
    </figure>
  );
}

export function ExerciseThumb({ exercise }: { exercise: Exercise }) {
  const picture = (
    <span className="thumb">
      {exercise.custom || exercise.removed ? (
        <Icon name="exercises" />
      ) : (
        <img src={source(exercise, 2)} alt="" loading="lazy" />
      )}
    </span>
  );
  return <MuscleInfo exercise={exercise} trigger={picture} />;
}
