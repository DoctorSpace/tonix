import type { ReactNode } from 'react';
import type { Exercise } from '../data/exercises';
import { muscleShare } from '../lib/volume';
import { BodyMap } from './BodyMap';
import { Info } from './Info';

export function MuscleInfo({ exercise, trigger }: { exercise: Exercise; trigger?: ReactNode }) {
  return (
    <Info label={`Какие мышцы работают: ${exercise.name}`} trigger={trigger}>
      <BodyMap
        intensity={Object.fromEntries(
          exercise.muscleGroups.map((muscle, i) => [muscle, muscleShare(i)]),
        )}
      />
      <p className="muted">Ярче всего основная мышца.</p>
    </Info>
  );
}
