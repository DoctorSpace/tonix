import { pictureOf, type Exercise } from '../data/exercises';
import { Icon } from './icons';
import { MuscleInfo } from './MuscleInfo';

export function ExerciseImage({ exercise }: { exercise: Exercise }) {
  if (exercise.custom) return null;
  return (
    <figure>
      <div className="pictures">
        <img
          src={pictureOf(exercise, 1)}
          alt={`${exercise.name}: начало движения`}
          loading="lazy"
        />
        <img src={pictureOf(exercise, 2)} alt={`${exercise.name}: конец движения`} loading="lazy" />
      </div>
      {exercise.pictureNote && <figcaption className="muted">{exercise.pictureNote}</figcaption>}
    </figure>
  );
}

export function ExercisePicture({ exercise }: { exercise: Exercise }) {
  return (
    <span className="thumb">
      {exercise.custom || exercise.removed ? (
        <Icon name="exercises" />
      ) : (
        <img src={pictureOf(exercise, 2)} alt="" loading="lazy" />
      )}
    </span>
  );
}

export function ExerciseThumb({ exercise }: { exercise: Exercise }) {
  return <MuscleInfo exercise={exercise} trigger={<ExercisePicture exercise={exercise} />} />;
}
