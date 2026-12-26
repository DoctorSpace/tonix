import { useState, type FormEvent } from 'react';
import { version } from '../../package.json';
import { ConfirmButton } from '../components/ConfirmButton';
import { DriveCard } from '../components/DriveCard';
import { Icon } from '../components/icons';
import { Info } from '../components/Info';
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

  return (
    <>
      <div className="between">
        <div>
          <h1>Настройки</h1>
          <p className="muted numeric">Версия {version}</p>
        </div>
        <Info label="Авторы рисунков и кнопок">
          <p>
            Рисунки: <a href="https://github.com/everkinetic/data">Everkinetic</a>, лицензия{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ru">CC BY-SA 4.0</a>. Белый
            фон убран, жим стоя собран из жима одной рукой. Кнопки и переключатели:{' '}
            <a href="https://github.com/uiverse-io/galaxy">Uiverse</a>, лицензия{' '}
            <a href="./uiverse-license.txt">MIT</a>.
          </p>
        </Info>
      </div>

      <div className="split">
        <PlanEditor />
        <div className="stack">
          {driveConfigured && <DriveCard />}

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
                        dispatch({
                          type: 'setDumbbells',
                          dumbbells: dumbbells.filter((d) => d !== kg),
                        })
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
              <button className="button secondary">Добавить гантель</button>
            </form>
          </section>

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
            <ConfirmButton
              label="Стереть дневник"
              className="button secondary"
              title="Стереть дневник?"
              confirmLabel="Стереть"
              cancelLabel="Отмена"
              onConfirm={() => dispatch({ type: 'reset' })}
            >
              Удалятся все подходы, свои тренировки и упражнения, гантели
              {drive.email && ', в том числе на Google Drive'}. Вернуть их не получится.
            </ConfirmButton>
          </section>
        </div>
      </div>
    </>
  );
}
