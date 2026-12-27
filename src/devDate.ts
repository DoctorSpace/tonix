// Тестовая дата, только для npm run dev. Убрать: удали этот файл и строку с devDate в main.tsx
import { addDays, dayKey } from './lib/date';
import { STORAGE_PREFIX } from './lib/storage';

const DAY_KEY = 'tonix:test-day';
const STATE_KEY = `${STORAGE_PREFIX}state`;

const testDay = sessionStorage.getItem(DAY_KEY);

if (testDay) {
  const RealDate = Date;
  const [year, month, day] = testDay.split('-').map(Number);
  const offset = new RealDate().setFullYear(year, month - 1, day) - RealDate.now();

  globalThis.Date = class extends RealDate {
    constructor(...args: unknown[]) {
      super(...((args.length ? args : [RealDate.now() + offset]) as [number]));
    }
    static now() {
      return RealDate.now() + offset;
    }
  } as DateConstructor;

  // Вкладка работает с копией: тестовые подходы не попадут в дневник и на Google Drive
  Object.defineProperty(window, 'localStorage', { value: sessionStorage });
}

const setDay = (day: string) => {
  if (!testDay) sessionStorage.setItem(STATE_KEY, localStorage.getItem(STATE_KEY) ?? 'null');
  sessionStorage.setItem(DAY_KEY, day);
  location.reload();
};

const button = (text: string, label: string, onClick: () => void) => {
  const element = document.createElement('button');
  element.textContent = text;
  element.ariaLabel = label;
  element.onclick = onClick;
  return element;
};

const today = dayKey();
const input = document.createElement('input');
input.type = 'date';
input.min = '2020-01-01';
input.max = '2099-12-31';
input.value = today;
input.ariaLabel = 'Тестовая дата';
input.onchange = () => input.value && input.validity.valid && setDay(input.value);

const panel = document.createElement('div');
panel.id = 'dev-date';
panel.style.cssText =
  'position:sticky;bottom:var(--nav-height);z-index:4;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;padding:8px;background:var(--panel);border-top:2px dashed var(--accent);font-size:14px';
panel.append(
  testDay ? 'Тест' : 'Дата',
  button('←', 'Предыдущий день', () => setDay(addDays(today, -1))),
  input,
  button('→', 'Следующий день', () => setDay(addDays(today, 1))),
);
if (testDay) {
  panel.append(
    button('Выйти', 'Выйти из теста и вернуть настоящий дневник', () => {
      sessionStorage.clear();
      location.reload();
    }),
  );
}
document.body.append(panel);
