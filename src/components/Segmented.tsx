import { useId } from 'react';

interface Props<T extends string | number> {
  legend: string;
  options: [value: T, label: string][];
  value: T;
  onChange: (value: T) => void;
}

export function Segmented<T extends string | number>({ legend, options, value, onChange }: Props<T>) {
  const name = useId();
  return (
    <fieldset className="segmented">
      <legend>{legend}</legend>
      <div className="row">
        {options.map(([option, label]) => (
          <label key={option} className="chip">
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
