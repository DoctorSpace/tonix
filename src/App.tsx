import { useEffect, useLayoutEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon } from './components/icons';
import { useApp } from './state';

const links = [
  { to: '/', icon: 'today', label: 'Сегодня' },
  { to: '/plan', icon: 'plan', label: 'План' },
  { to: '/report', icon: 'report', label: 'Отчёт' },
  { to: '/exercises', icon: 'exercises', label: 'Упражнения' },
] as const;

export function Layout() {
  const { state, saveFailed, drive } = useApp();
  const { pathname } = useLocation();
  const { theme } = state.settings;

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Скобки обязательны: в новых Chrome scrollTo возвращает Promise, а React ждёт функцию очистки
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="layout">
      <header>
        <span className="brand">
          <Icon name="exercises" />
          Tonix
        </span>
        <nav aria-label="Разделы">
          {links.map(({ to, icon, label }) => (
            <NavLink key={to} to={to}>
              <Icon name={icon} />
              {label}
            </NavLink>
          ))}
        </nav>
        <NavLink to="/settings" aria-label="Настройки">
          <Icon name="settings" />
          <span>Настройки</span>
        </NavLink>
      </header>
      {saveFailed && (
        <p className="card" role="alert">
          Браузер не даёт сохранить данные. Новые записи пропадут, когда закроешь вкладку.
        </p>
      )}
      {drive.email && drive.problem && (
        <div className="card stack" role="alert">
          {drive.problem === 'signin' ? (
            <>
              <p>Вход в Google истёк. Новые записи пока только в этом браузере.</p>
              {drive.signInError && <p>Войти не получилось. {drive.signInError}</p>}
              <button className="button" onClick={drive.connect}>
                Войти и сохранить на диск
              </button>
            </>
          ) : (
            <p>
              Не получилось сохранить на Google Drive. Записи целы в этом браузере, приложение
              попробует снова, когда ты вернёшься на вкладку или что-то запишешь.
            </p>
          )}
        </div>
      )}
      <main key={pathname}>
        <Outlet />
      </main>
    </div>
  );
}
