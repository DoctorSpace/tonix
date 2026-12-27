import { useEffect, useRef, useState } from 'react';
import { playSignal } from '../lib/signal';
import { STORAGE_PREFIX, useLocalStorage } from '../lib/storage';
import { Segmented } from './Segmented';

/** Если вернуться на вкладку позже, сигнал уже ни к чему */
const LATE_SEC = 5;

/** Отсчёт идёт от времени подхода, поэтому переживает перезагрузку и фоновую вкладку */
export function RestTimer({ since }: { since: string }) {
  const [duration, setDuration] = useLocalStorage(`${STORAGE_PREFIX}rest`, 90);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  const elapsed = Math.max(0, now - Date.parse(since));
  const left = Math.max(0, Math.ceil(duration - elapsed / 1000));

  const resting = useRef(false);
  useEffect(() => {
    if (left === 0 && resting.current && elapsed / 1000 - duration < LATE_SEC) playSignal();
    resting.current = left > 0;
  }, [left]);

  return (
    <section className="card hero stack">
      <div>
        <p className="muted">Отдых</p>
        <p className="number timer" role="timer">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </p>
        <progress value={left} max={duration} aria-hidden="true" />
        <p role="status">{left === 0 && 'Отдых окончен, гантели остыли'}</p>
      </div>
      <Segmented
        legend="Сколько отдыхать"
        options={[
          [60, '60 сек'],
          [90, '90 сек'],
          [120, '120 сек'],
        ]}
        value={duration}
        onChange={setDuration}
      />
    </section>
  );
}
