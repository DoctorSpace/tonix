import { Link } from 'react-router-dom';
import { dayKey, lastMonday } from '../lib/date';
import { STORAGE_PREFIX, useLocalStorage } from '../lib/storage';
import { isFullWeek } from '../lib/volume';
import { useApp } from '../state';
import { Icon } from './icons';

/** Подсказка живёт до конца недели или до нажатия «Оставить как есть» */
export function LoadHint() {
  const { state, exerciseById } = useApp();
  const [seen, setSeen] = useLocalStorage(`${STORAGE_PREFIX}load-hint`, '');
  const monday = lastMonday(dayKey());

  if (seen === monday || !isFullWeek(state.habits, state.sets, exerciseById, monday)) return null;

  return (
    <section className="card stack">
      <h2 className="title">
        <Icon name="report" />
        Можно повысить нагрузку
      </h2>
      <p>
        Прошлая неделя прошла без пропусков. Желательно взять гантели тяжелее или добавить
        повторения в плане, но это не обязательно.
      </p>
      <div className="actions">
        <Link className="button secondary" to="/settings">
          Изменить план
        </Link>
        <button type="button" className="button secondary" onClick={() => setSeen(monday)}>
          Оставить как есть
        </button>
      </div>
    </section>
  );
}
