import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { formatWeight } from '../lib/volume';
import { useApp, type WorkoutSet } from '../state';

interface Props {
  set: WorkoutSet;
  onRemove: () => void;
  onClose: () => void;
}

export function SetEditor({ set, onRemove, onClose }: Props) {
  const { state, dispatch, exerciseById } = useApp();
  const { dumbbells, kettlebells = [] } = state.inventory;
  const exercise = exerciseById.get(set.exerciseId);
  const inventory = exercise?.equipment === 'kettlebell' ? kettlebells : dumbbells;
  // Этой гантели могло уже не остаться в инвентаре
  const weights =
    exercise?.equipment === 'bodyweight'
      ? []
      : [...new Set([...inventory, set.weightKg])].filter((kg) => kg > 0).sort((a, b) => a - b);
  const [weight, setWeight] = useState(set.weightKg || (weights[0] ?? 0));
  const [reps, setReps] = useState(String(set.reps || ''));
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    dispatch({ type: 'updateSet', id: set.id, changes: { weightKg: weight, reps: Number(reps) } });
    dialog.current!.close();
  };

  return (
    <dialog ref={dialog} className="card" aria-labelledby={titleId} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <h2 id={titleId}>{exercise?.name ?? 'Подход'}</h2>
        {weights.length > 0 && (
          <label>
            Вес
            <select value={weight} onChange={(e) => setWeight(Number(e.target.value))}>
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
        <div className="actions">
          <button
            type="button"
            className="button secondary"
            onClick={() => dialog.current!.close()}
          >
            Отмена
          </button>
          <button className="button">Сохранить</button>
        </div>
        <button
          type="button"
          className="button secondary danger"
          onClick={() => {
            dialog.current!.close();
            onRemove();
          }}
        >
          Удалить подход
        </button>
      </form>
    </dialog>
  );
}
