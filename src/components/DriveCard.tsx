import { useEffect } from 'react';
import { loadGoogle } from '../lib/drive';
import { useApp } from '../state';
import { Icon } from './icons';

export function DriveCard() {
  const { email, signInError, savedAt, connect, disconnect } = useApp().drive;

  useEffect(() => {
    loadGoogle().catch(() => {});
  }, []);

  return (
    <section className="card stack">
      <h2 className="title">
        <Icon name="cloud" />
        Google Drive
      </h2>
      {email ? (
        <>
          <p>{email}</p>
          <p className="muted numeric">
            {savedAt
              ? `Последнее сохранение: ${savedAt.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`
              : 'После открытия страницы ещё не сохраняли'}
          </p>
          <button className="button secondary" onClick={disconnect}>
            Отключить
          </button>
        </>
      ) : (
        <>
          <p className="muted">
            План, подходы, свои упражнения, гантели и гиря будут храниться в папке Tonix на твоём диске.
            Другие файлы приложение не видит.
          </p>
          {signInError && <p role="alert">Войти не получилось. {signInError}</p>}
          <button className="button" onClick={connect}>
            Подключить Google Drive
          </button>
        </>
      )}
    </section>
  );
}
