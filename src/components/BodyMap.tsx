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
  /** Мышцы становятся кнопками, нажатыми считаются закрашенные */
  onSelect?: (muscle: MuscleGroup) => void;
}

export function BodyMap({ intensity, onSelect }: Props) {
  const [active, setActive] = useState<{ muscle: MuscleGroup; x: number; top: number }>();
  const label = (muscle: MuscleGroup) =>
    onSelect
      ? muscleNames[muscle]
      : `${muscleNames[muscle]}: ${Math.round((intensity[muscle] ?? 0) * 100)}%`;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 400 620"
        role="group"
        aria-label={onSelect ? 'Выбор группы мышц' : 'Нагрузка на группы мышц'}
        onKeyDown={(e) => e.key === 'Escape' && setActive(undefined)}
      >
        {views.map(({ id, title, x, muscles }) => (
          <g key={id} transform={`translate(${x} 0)`}>
            <circle className={styles.silhouette} cy={50} r={26} />
            <path className={styles.silhouette} d={silhouette} />
            {/* Руки на рисунке узкие, пальцем в них не попасть: ловим касания и вокруг мышцы */}
            {onSelect &&
              muscles.map(({ muscle, d }) => (
                <path key={muscle} className={styles.hit} d={d} onClick={() => onSelect(muscle)} />
              ))}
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
                  role={onSelect ? 'button' : 'img'}
                  aria-pressed={onSelect && !!intensity[muscle]}
                  aria-label={`${label(muscle)}, ${title.toLowerCase()}`}
                  tabIndex={0}
                  onClick={() => {
                    show();
                    onSelect?.(muscle);
                  }}
                  onKeyDown={(e) => {
                    if (!onSelect || (e.key !== 'Enter' && e.key !== ' ')) return;
                    e.preventDefault();
                    onSelect(muscle);
                  }}
                  onFocus={show}
                  onBlur={hide}
                  // На тач-экране leave приходит сразу после касания и спрятал бы подпись
                  onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}
                />
              );
            })}
            <text className={styles.caption} y={610}>
              {title}
            </text>
          </g>
        ))}
      </svg>
      {active && (
        <div
          className={styles.tooltip}
          style={{ left: `${active.x / 4}%`, top: `${active.top / 6.2}%` }}
          aria-hidden="true"
        >
          {label(active.muscle)}
        </div>
      )}
    </div>
  );
}
