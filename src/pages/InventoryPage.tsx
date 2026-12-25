import { useState, type FormEvent } from 'react';
import { DriveCard } from '../components/DriveCard';
import { Icon } from '../components/icons';
import { PlanEditor } from '../components/PlanEditor';
import { Segmented } from '../components/Segmented';
import { driveConfigured } from '../lib/drive';
import { formatWeight } from '../lib/volume';
import { useApp } from '../state';

export function InventoryPage() {
  const { state, dispatch, drive } = useApp();
  const { dumbbells } = state.inventory;
  const [weight, setWeight] = useState('');

  const add = (e: FormEvent) => {
    e.preventDefault();
    const kg = Number(weight);
    if (!dumbbells.includes(kg)) {
      dispatch({ type: 'setDumbbells', dumbbells: [...dumbbells, kg].sort((a, b) => a - b) });
    }
    setWeight('');
  };

  const reset = () => {
    if (
      confirm('Удалить все подходы, свои тренировки и упражнения, гантели? Вернуть их не получится.')
    ) {
      dispatch({ type: 'reset' });
    }
  };

  return (
    <>
      <h1>Настройки</h1>

      <PlanEditor />

      <section className="card stack">
        <h2 className="title">
          <Icon name="exercises" />
          Гантели
        </h2>
        {dumbbells.length === 0 ? (
          <p className="muted">Гантелей нет. Остаётся качать силу воли.</p>
        ) : (
          <ul className="row weights">
            {dumbbells.map((kg) => (
              <li key={kg}>
                <span className="numeric">{formatWeight(kg)}</span>
                <button
                  className="icon-button"
                  aria-label={`Убрать гантель ${formatWeight(kg)}`}
                  onClick={() =>
                    dispatch({ type: 'setDumbbells', dumbbells: dumbbells.filter((d) => d !== kg) })
                  }
                >
                  <Icon name="remove" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="stack" onSubmit={add}>
          <label>
            Вес одной гантели, кг
            <input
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
          <button className="button">Добавить гантель</button>
        </form>
      </section>

      {driveConfigured && <DriveCard />}

      <section className="card stack">
        <h2 className="title">
          <Icon name="theme" />
          Оформление
        </h2>
        <Segmented
          legend="Тема"
          options={[
            ['light', 'Светлая'],
            ['dark', 'Тёмная'],
          ]}
          value={state.settings.theme}
          onChange={(theme) => dispatch({ type: 'setSettings', settings: { theme } })}
        />
      </section>

      <section className="card stack">
        <h2 className="title">
          <Icon name="reset" />
          Сброс
        </h2>
        <p className="muted">
          {drive.email
            ? 'Данные сотрутся в этом браузере, на Google Drive и на других подключённых устройствах.'
            : 'Данные хранятся только в этом браузере, другие устройства их не получают.'}
        </p>
        <button className="button secondary" onClick={reset}>
          Стереть дневник
        </button>
      </section>
    </>
  );
}
