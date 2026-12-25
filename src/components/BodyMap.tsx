import { useState, type CSSProperties } from 'react';
import { back, front, muscleNames, silhouette, type MuscleGroup } from '../data/muscleMap';
import styles from './BodyMap.module.css';

const views = [
  { id: 'front', title: 'Спереди', x: 100, muscles: front },
  { id: 'back', title: 'Сзади', x: 300, muscles: back },
];

// Слабая нагрузка иначе сливается с фоном тёмной темы, точный процент есть в подписи
const visible = (load = 0) => (load > 0 ? 0.2 + 0.8 * load : 0);

interface Props {
  /** Нагрузка на группу от 0 до 1 */
  intensity: Partial<Record<MuscleGroup, number>>;
}

export function BodyMap({ intensity }: Props) {
  const [active, setActive] = useState<{ muscle: MuscleGroup; x: number; top: number }>();
  const label = (muscle: MuscleGroup) =>
    `${muscleNames[muscle]}: ${Math.round((intensity[muscle] ?? 0) * 100)}%`;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 400 600"
        role="group"
        aria-label="Нагрузка на группы мышц"
        onKeyDown={(e) => e.key === 'Escape' && setActive(undefined)}
      >
        {views.map(({ id, title, x, muscles }) => (
          <g key={id} transform={`translate(${x} 0)`}>
            <circle className={styles.silhouette} cy={50} r={26} />
            <path className={styles.silhouette} d={silhouette} />
            {muscles.map(({ muscle, d, top }) => {
              const show = () => setActive({ muscle, x, top });
              const hide = () => setActive(undefined);
              const isActive = active?.muscle === muscle && active.x === x;
              return (
                <path
                  key={muscle}
                  d={d}
                  data-muscle={muscle}
                  className={isActive ? `${styles.muscle} ${styles.active}` : styles.muscle}
                  style={{ '--intensity': visible(intensity[muscle]) } as CSSProperties}
                  role="img"
                  aria-label={`${label(muscle)}, ${title.toLowerCase()}`}
                  tabIndex={0}
                  onClick={show}
                  onFocus={show}
                  onBlur={hide}
                  // На тач-экране leave приходит сразу после касания и спрятал бы подпись
                  onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}
                />
              );
            })}
            <text className={styles.caption} y={592}>
              {title}
            </text>
          </g>
        ))}
      </svg>
      {active && (
        <div
          className={styles.tooltip}
          style={{ left: `${active.x / 4}%`, top: `${active.top / 6}%` }}
          aria-hidden="true"
        >
          {label(active.muscle)}
        </div>
      )}
    </div>
  );
}
