import { dayKey } from '../lib/date';
import { useApp, type Habit } from '../state';

const weekdays = [
  { day: 1, short: 'Пн', full: 'Понедельник' },
  { day: 2, short: 'Вт', full: 'Вторник' },
  { day: 3, short: 'Ср', full: 'Среда' },
  { day: 4, short: 'Чт', full: 'Четверг' },
  { day: 5, short: 'Пт', full: 'Пятница' },
  { day: 6, short: 'Сб', full: 'Суббота' },
  { day: 0, short: 'Вс', full: 'Воскресенье' },
];

export function DayPicker({ habit: { id, title, schedule } }: { habit: Habit }) {
  const { dispatch } = useApp();
  return (
    <div className="days" role="group" aria-label={`Дни: ${title}`}>
      {weekdays.map(({ day, short, full }) => (
        <label key={day} className="chip">
          <input
            type="checkbox"
            aria-label={full}
            checked={schedule.includes(day)}
            onChange={(e) =>
              dispatch({
                type: 'setSchedule',
                id,
                schedule: e.target.checked ? [...schedule, day] : schedule.filter((d) => d !== day),
                day: dayKey(),
              })
            }
          />
          {short}
        </label>
      ))}
    </div>
  );
}
