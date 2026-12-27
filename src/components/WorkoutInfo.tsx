import type { ReactNode } from 'react';
import { muscleNames, type MuscleGroup } from '../data/muscleMap';
import { plannedLoad } from '../lib/volume';
import { useApp, type Habit } from '../state';
import { BodyMap } from './BodyMap';
import { Info } from './Info';

interface Props {
  workout: Pick<Habit, 'title' | 'exerciseIds' | 'targets'>;
  trigger?: ReactNode;
}

export function WorkoutInfo({ workout, trigger }: Props) {
  const { exerciseById } = useApp();
  const load = plannedLoad(workout, exerciseById);
  const muscles = (Object.keys(load) as MuscleGroup[]).sort((a, b) => load[b]! - load[a]!);
  if (muscles.length === 0) return null;
  return (
    <Info label={`Какие мышцы работают: ${workout.title}`} trigger={trigger}>
      <BodyMap intensity={load} />
      <p className="muted">{muscles.map((muscle) => muscleNames[muscle]).join(', ')}</p>
    </Info>
  );
}
