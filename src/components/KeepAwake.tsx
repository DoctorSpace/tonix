import { useEffect } from 'react';

/** Экран не гаснет, пока открыта тренировка: иначе таймер отдыха замер бы вместе с ним */
export function KeepAwake() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let active = true;

    // Браузер снимает блокировку, когда вкладку сворачивают
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (active) lock = next;
        else await next.release();
      } catch {
        // Не поддерживается или садится батарея: экран погаснет как обычно
      }
    };

    void request();
    document.addEventListener('visibilitychange', request);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', request);
      lock?.release().catch(() => {});
    };
  }, []);

  return null;
}
