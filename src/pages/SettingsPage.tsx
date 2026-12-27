import { version } from '../../package.json';
import { ConfirmButton } from '../components/ConfirmButton';
import { DriveCard } from '../components/DriveCard';
import { Icon } from '../components/icons';
import { Info } from '../components/Info';
import { Segmented } from '../components/Segmented';
import { driveConfigured } from '../lib/drive';
import { useApp } from '../state';

export function SettingsPage() {
  const { state, dispatch, drive } = useApp();

  return (
    <div className="settings stack">
      <h1>Настройки</h1>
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
        <ConfirmButton
          label="Стереть дневник"
          className="button secondary danger"
          title="Стереть дневник?"
          confirmLabel="Стереть"
          cancelLabel="Отмена"
          danger
          onConfirm={() => dispatch({ type: 'reset' })}
        >
          Удалятся все подходы, свои тренировки и упражнения, гантели и гиря
          {drive.email && ', в том числе на Google Drive'}. Вернуть их не получится.
        </ConfirmButton>
      </section>
      <section className="card stack">
        <div className="between">
          <h2 className="title">
            <Icon name="exercises" />О приложении
          </h2>
          <Info label="Авторы рисунков и кнопок">
            <p>
              Рисунки: <a href="https://github.com/everkinetic/data">Everkinetic</a>, лицензия{' '}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ru">CC BY-SA 4.0</a>.
              Белый фон убран, жим стоя собран из жима одной рукой. Упражнения с гирей:{' '}
              <a href="https://github.com/bryllim/workout-guide">Workout Guide, Bryl Lim</a>, та же
              лицензия, цвет изменён, часть гантелей заменена на гирю. Кнопки и переключатели:{' '}
              <a href="https://github.com/uiverse-io/galaxy">Uiverse</a>, лицензия{' '}
              <a href="./uiverse-license.txt">MIT</a>.
            </p>
          </Info>
        </div>
        <p className="numeric">Tonix, версия {version}</p>
      </section>
    </div>
  );
}
