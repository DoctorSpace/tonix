import type { CSSProperties } from 'react';
import { plural } from '../lib/volume';

const LENGTH = 7;

export function StreakDots({ streak }: { streak: number }) {
  // После седьмого блина гриф собирается заново
  const filled = streak === 0 ? 0 : ((streak - 1) % LENGTH) + 1;
  return (
    <div>
      <p>
        <span className="number">{streak}</span>{' '}
        {plural(streak, 'тренировка', 'тренировки', 'тренировок')} без пропусков
      </p>
      <div className="plates" aria-hidden="true">
        {Array.from({ length: LENGTH }, (_, i) => (
          <i
            key={i}
            className={i < filled ? 'filled' : undefined}
            style={{ '--i': i } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
