import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Exercise } from '../data/exercises';
import { formatWeight } from '../lib/volume';
import { useApp } from '../state';

interface Props {
  equipment: Exercise['equipment'];
  /** Прошлый вес: подставится, если он ещё есть в инвентаре */
  lastWeight?: number;
  reps: number;
  onSubmit: (weightKg: number, reps: number) => void;
}

export function SetForm({ equipment, lastWeight, reps: initialReps, onSubmit }: Props) {
  const { dumbbells, kettlebells = [] } = useApp().state.inventory;
  const bodyweight = equipment === 'bodyweight';
  const kettlebell = equipment === 'kettlebell';
  const weights = kettlebell ? kettlebells : dumbbells;
  const [picked, setPicked] = useState(lastWeight);
  const [reps, setReps] = useState(String(initialReps));
  const weight = weights.find((kg) => kg === picked) ?? weights[0];

  if (!bodyweight && weight === undefined) {
    return (
      <section className="card stack">
        <p>
          В инвентаре нет{' '}
          {kettlebell ? 'гири, а это упражнение без неё' : 'гантелей, а это упражнение без них'} не
          записать.
        </p>
        <Link className="button" to="/plan">
          {kettlebell ? 'Добавить гирю' : 'Добавить гантели'}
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
          {kettlebell ? 'Гиря' : 'Гантель'}
          <select value={weight} onChange={(e) => setPicked(Number(e.target.value))}>
            {weights.map((kg) => (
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
