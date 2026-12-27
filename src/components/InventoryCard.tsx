import { useId, useRef, useState, type FormEvent } from 'react';
import { formatWeight } from '../lib/volume';
import { useApp, type WeightKind } from '../state';
import { Icon } from './icons';
import { Segmented } from './Segmented';

const kinds = [
  { kind: 'dumbbells', icon: 'exercises', name: 'Гантель', accusative: 'гантель' },
  { kind: 'kettlebells', icon: 'kettlebell', name: 'Гиря', accusative: 'гирю' },
] as const;

export function InventoryCard() {
  const { state, dispatch } = useApp();
  const { dumbbells, kettlebells = [] } = state.inventory;
  const weights = { dumbbells, kettlebells };
  const [kind, setKind] = useState<WeightKind>('dumbbells');
  const [weight, setWeight] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const weightInput = useRef<HTMLInputElement>(null);
  const titleId = useId();

  const save = (target: WeightKind, next: number[]) =>
    dispatch({ type: 'setWeights', kind: target, weights: next });

  const open = () => {
    setWeight('');
    dialog.current!.showModal();
    weightInput.current!.focus();
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    const kg = Number(weight);
    // Гиря одна: новый вес заменяет прежний
    if (kind === 'kettlebells') save(kind, [kg]);
    else if (!dumbbells.includes(kg))
      save(
        kind,
        [...dumbbells, kg].sort((a, b) => a - b),
      );
    dialog.current!.close();
  };

  const { accusative } = kinds.find((item) => item.kind === kind)!;
  const replace = kind === 'kettlebells' && kettlebells.length > 0;

  return (
    <section className="card stack">
      <div className="between">
        <h2 className="title">
          <Icon name="exercises" />
          Инвентарь
        </h2>
        <button
          type="button"
          className="icon-button accent"
          aria-label="Добавить в инвентарь"
          onClick={open}
        >
          <Icon name="add" />
        </button>
      </div>
      {dumbbells.length + kettlebells.length === 0 ? (
        <p className="muted">Инвентарь пуст. Остаётся качать силу воли.</p>
      ) : (
        <ul className="row weights">
          {kinds.flatMap((item) =>
            weights[item.kind].map((kg) => (
              <li key={`${item.kind}-${kg}`}>
                <Icon name={item.icon} />
                <span className="numeric">
                  {item.name} {formatWeight(kg)}
                </span>
                <button
                  className="icon-button"
                  aria-label={`Убрать ${item.accusative} ${formatWeight(kg)}`}
                  onClick={() =>
                    save(
                      item.kind,
                      weights[item.kind].filter((other) => other !== kg),
                    )
                  }
                >
                  <Icon name="remove" />
                </button>
              </li>
            )),
          )}
        </ul>
      )}
      <dialog ref={dialog} className="card" aria-labelledby={titleId}>
        <form className="stack" onSubmit={add}>
          <h2 id={titleId}>Добавить в инвентарь</h2>
          <Segmented
            legend="Что добавить"
            options={kinds.map((item): [WeightKind, string] => [item.kind, item.name])}
            value={kind}
            onChange={setKind}
          />
          <label>
            {kind === 'kettlebells' ? 'Вес гири, кг' : 'Вес одной гантели, кг'}
            <input
              ref={weightInput}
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
          <div className="actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => dialog.current!.close()}
            >
              Отмена
            </button>
            <button className="button">
              {replace ? 'Заменить' : 'Добавить'} {accusative}
            </button>
          </div>
        </form>
      </dialog>
    </section>
  );
}
