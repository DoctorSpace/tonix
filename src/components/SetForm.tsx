import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { formatWeight } from '../lib/volume';
import { useApp } from '../state';

interface Props {
  bodyweight: boolean;
  /** Прошлый вес: подставится, если такая гантель ещё есть в инвентаре */
  lastWeight?: number;
  reps: number;
  onSubmit: (weightKg: number, reps: number) => void;
}

export function SetForm({ bodyweight, lastWeight, reps: initialReps, onSubmit }: Props) {
  const { dumbbells } = useApp().state.inventory;
  const [picked, setPicked] = useState(lastWeight);
  const [reps, setReps] = useState(String(initialReps));
  const weight = dumbbells.find((kg) => kg === picked) ?? dumbbells[0];

  if (!bodyweight && weight === undefined) {
    return (
      <section className="card stack">
        <p>В инвентаре нет гантелей, а это упражнение без них не записать.</p>
        <Link className="button" to="/settings">
          Добавить гантели
        </Link>
      </section>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(bodyweight ? 0 : weight, Number(reps));
  };

  return (
    <form className="set-form" onSubmit={submit}>
      {!bodyweight && (
        <label>
          Гантель
          <select value={weight} onChange={(e) => setPicked(Number(e.target.value))}>
            {dumbbells.map((kg) => (
              <option key={kg} value={kg}>
                {formatWeight(kg)}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Повторения
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={200}
          required
          value={reps}
          onChange={(e) => setReps(e.target.value)}
        />
      </label>
      <button className="button">Записать</button>
    </form>
  );
}
