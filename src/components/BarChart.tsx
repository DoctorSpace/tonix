import { useEffect, useRef } from 'react';
import { formatDay } from '../lib/date';

interface Props {
  days: { day: string; value: number }[];
  format: (value: number) => string;
}

export function BarChart({ days, format }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const max = Math.max(...days.map(({ value }) => value));

  useEffect(() => {
    scroller.current?.scrollTo(scroller.current.scrollWidth, 0);
  }, [days.length]);

  return (
    <figure className="chart">
      <p className="muted numeric">Максимум за день: {format(max)}</p>
      <div
        ref={scroller}
        className="chart-scroll"
        tabIndex={0}
        role="group"
        aria-label="График объёма по дням"
      >
        <svg
          viewBox={`0 0 ${days.length} 100`}
          preserveAspectRatio="none"
          style={{ minWidth: days.length * 8 }}
          role="img"
          aria-label={`Объём по дням, максимум ${format(max)}`}
        >
          {days.map(({ day, value }, i) => {
            const height = max ? (value / max) * 100 : 0;
            return (
              <rect key={day} x={i + 0.15} y={100 - height} width={0.7} height={height}>
                <title>{`${formatDay(day)}: ${format(value)}`}</title>
              </rect>
            );
          })}
        </svg>
      </div>
      <figcaption className="muted">
        <span>{formatDay(days[0].day)}</span>
        {days.length > 1 && <span>{formatDay(days[days.length - 1].day)}</span>}
      </figcaption>
    </figure>
  );
}
