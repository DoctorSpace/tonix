import { useEffect, useRef, type CSSProperties } from 'react';
import { formatDay, parseDay } from '../lib/date';

interface Props {
  /** Без value день пустой, выбрать его нельзя */
  days: { day: string; value?: number; label: string }[];
  format: (value: number) => string;
  selected?: string;
  /** Повторное нажатие снимает выбор */
  onSelect: (day?: string) => void;
}

export function BarChart({ days, format, selected, onSelect }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const max = Math.max(...days.map(({ value = 0 }) => value));

  useEffect(() => {
    scroller.current?.scrollTo(scroller.current.scrollWidth, 0);
  }, [days.length]);

  return (
    <figure>
      <p className="muted numeric">Максимум за день: {format(max)}</p>
      <div
        ref={scroller}
        className={selected ? 'bars picked' : 'bars'}
        role="group"
        aria-label="Выбор дня на графике"
      >
        {days.map(({ day, value, label }) => (
          <button
            key={day}
            type="button"
            className="bar numeric"
            disabled={value === undefined}
            aria-pressed={day === selected}
            aria-label={`${formatDay(day)}: ${label}`}
            title={`${formatDay(day)}: ${label}`}
            style={{ '--share': max ? (value ?? 0) / max : 0 } as CSSProperties}
            onClick={() => onSelect(day === selected ? undefined : day)}
          >
            <span>{parseDay(day).getDate()}</span>
          </button>
        ))}
      </div>
      <figcaption className="muted">
        {formatDay(days[0].day)}
        {days.length > 1 && ` – ${formatDay(days[days.length - 1].day)}`}
      </figcaption>
    </figure>
  );
}
