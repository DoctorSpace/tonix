import { formatWeight, plural, totals } from '../lib/volume';
import type { WorkoutSet } from '../state';

export function Totals({ sets }: { sets: WorkoutSet[] }) {
  const sum = totals(sets);
  return (
    <ul className="totals">
      <li>
        <span className="number">{sum.sets}</span>{' '}
        {plural(sum.sets, 'подход', 'подхода', 'подходов')}
      </li>
      <li>
        <span className="number">{sum.reps}</span>{' '}
        {plural(sum.reps, 'повторение', 'повторения', 'повторений')}
      </li>
      {sum.volume > 0 && (
        <li>
          <span className="number">{formatWeight(sum.volume)}</span> объёма
        </li>
      )}
    </ul>
  );
}
