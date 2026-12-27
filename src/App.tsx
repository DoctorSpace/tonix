import { useLayoutEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { Icon } from './components/icons';
import { useApp } from './state';

const links = [
  { to: '/', icon: 'today', label: 'Сегодня' },
  { to: '/plan', icon: 'plan', label: 'План' },
  { to: '/report', icon: 'report', label: 'Отчёт' },
  { to: '/exercises', icon: 'exercises', label: 'Упражнения' },
] as const;

// Место на странице восстанавливаем сами: браузер делает это раньше, чем React её нарисует
history.scrollRestoration = 'manual';

export function Layout() {
  const { state, saveFailed, drive } = useApp();
  const { pathname, key } = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const opened = useRef(false);
  const { theme } = state.settings;

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useLayoutEffect(() => {
    // По кнопке «Назад» страница открывается там, где её оставили
    window.scrollTo(0, navigationType === 'POP' ? (positions.current.get(key) ?? 0) : 0);

    const heading = document.querySelector<HTMLElement>('main h1');
    const section = pathname.startsWith('/workout')
      ? 'Тренировка'
      : (links.find(({ to }) => to === pathname)?.label ?? heading?.textContent);
    document.title = `${section} — Tonix`;
    // Фокус на заголовке сообщает о новой странице программам чтения с экрана
    if (opened.current && heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    opened.current = true;

    const save = () => {
      positions.current.set(key, window.scrollY);
    };
    window.addEventListener('scroll', save);
    return () => window.removeEventListener('scroll', save);
  }, [key]);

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
