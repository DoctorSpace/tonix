import { useId, useLayoutEffect, useRef } from 'react';

interface Props<T extends string | number> {
  legend: string;
  options: [value: T, label: string][];
  value: T;
  onChange: (value: T) => void;
}

export function Segmented<T extends string | number>({ legend, options, value, onChange }: Props<T>) {
  const name = useId();
  const track = useRef<HTMLDivElement>(null);
  const glider = useRef<HTMLSpanElement>(null);

  // Подписи разной длины, поэтому плашка берёт место и ширину у выбранной
  useLayoutEffect(() => {
    const move = () => {
      const option = track.current!.querySelector<HTMLElement>('.option:has(:checked)');
      if (!option) return;
      glider.current!.style.width = `${option.offsetWidth}px`;
      glider.current!.style.height = `${option.offsetHeight}px`;
      glider.current!.style.transform = `translate(${option.offsetLeft}px, ${option.offsetTop}px)`;
    };
    move();
    const observer = new ResizeObserver(move);
    observer.observe(track.current!);
    return () => observer.disconnect();
  }, [value]);

  return (
    <fieldset className="segmented">
      <legend>{legend}</legend>
      <div ref={track} className="track">
        <span ref={glider} className="glider" />
        {options.map(([option, label]) => (
          <label key={option} className="option">
            <input
              type="radio"
              name={name}
              checked={option === value}
              onChange={() => onChange(option)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
