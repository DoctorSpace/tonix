import { useCallback, useState } from 'react';

export const STORAGE_PREFIX = 'tonix:v1:';

function read<T>(key: string, initial: T): T {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
    return raw === null ? initial : (JSON.parse(raw) as T);
  } catch {
    // Повреждённую запись откладываем, иначе следующее сохранение её затрёт
    if (raw !== null) write(`${key}:broken`, raw);
    return initial;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState(() => read(key, initial));
  const [failed, setFailed] = useState(false);
  const save = useCallback(
    (next: T) => {
      setValue(next);
      setFailed(!write(key, next));
    },
    [key],
  );
  return [value, save, failed] as const;
}
