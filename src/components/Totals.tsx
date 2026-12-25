import { formatWeight, plural, totals } from '../lib/volume';
import type { WorkoutSet } from '../state';

export function Totals({ sets }: { sets: WorkoutSet[] }) {
  const sum = totals(sets);
  return (
    <p className="numeric">
      {sum.sets} {plural(sum.sets, 'подход', 'подхода', 'подходов')} / {sum.reps}{' '}
      {plural(sum.reps, 'повторение', 'повторения', 'повторений')} /{' '}
      {formatWeight(sum.volume)} объёма
    </p>
  );
}
