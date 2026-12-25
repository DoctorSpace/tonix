import { useState, type FormEvent } from 'react';
import { formatWeight } from '../lib/volume';
import { useApp } from '../state';

interface Props {
  weightKg?: number;
  reps: number;
  onSubmit: (weightKg: number, reps: number) => void;
}

export function SetForm({ weightKg, reps: initialReps, onSubmit }: Props) {
  const { dumbbells } = useApp().state.inventory;
  const [weight, setWeight] = useState(String(weightKg ?? ''));
  const [reps, setReps] = useState(String(initialReps));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(Number(weight), Number(reps));
  };

  return (
    <form className="stack" onSubmit={submit}>
      {dumbbells.length > 0 && (
        <div className="row" role="group" aria-label="Гантели из инвентаря">
          {dumbbells.map((kg) => (
            <button
              key={kg}
              type="button"
              className="chip"
              aria-pressed={kg === Number(weight)}
              onClick={() => setWeight(String(kg))}
            >
              {formatWeight(kg)}
            </button>
          ))}
        </div>
      )}
      <div className="fields">
        <label>
          Вес одной гантели, кг
          <input
            className="number"
            type="number"
            inputMode="decimal"
            min={0.5}
            max={500}
            step="any"
            required
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </label>
        <label>
          Повторения
          <input
            className="number"
            type="number"
            inputMode="numeric"
            min={1}
            max={200}
            required
            value={reps}
            onChange={(e) => setReps(e.target.value)}
          />
        </label>
      </div>
      <button className="button">Записать подход</button>
    </form>
  );
}
