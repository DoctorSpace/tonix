import { useEffect, useRef, useState } from 'react';
import type { AppState } from '../state';
import {
  download,
  explainSignIn,
  loadGoogle,
  signIn,
  SignInRequired,
  upload,
  type DriveAccount,
} from './drive';
import { isSame, mergeState, type SyncedState } from './merge';
import { STORAGE_PREFIX, useLocalStorage } from './storage';

const SAVE_DELAY_MS = 1500;

export function useDrive(state: AppState, onRemote: (remote: SyncedState) => void) {
  const [account, setAccount] = useLocalStorage<DriveAccount | null>(`${STORAGE_PREFIX}drive`, null);
  const [problem, setProblem] = useState<'signin' | 'error' | null>(null);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const latest = useRef(state);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    latest.current = state;
  }, [state]);

  const connected = account !== null;
  useEffect(() => {
    if (connected) loadGoogle().catch(() => {});
  }, [connected]);

  useEffect(() => {
    if (!account) return;
    let active = true;

    const run = async () => {
      if (!active) return;
      try {
        if (account.expiresAt <= Date.now()) throw new SignInRequired();
        const file = await download(account.token);
        if (!active) return;
        const { settings: _, ...local } = latest.current;
        const merged = file ? mergeState(local, file.state) : local;
        if (file) onRemote(file.state);
        if (!file || !isSame(merged, file.state)) await upload(account.token, merged, file?.id);
        setSavedAt(new Date());
        setProblem(null);
      } catch (error) {
        if (!active) return;
        const expired = error instanceof SignInRequired;
        if (!expired) console.error(error);
        setProblem(expired ? 'signin' : 'error');
      }
    };
    // По очереди: два одновременных запуска создали бы два файла
    const sync = () => {
      queue.current = queue.current.then(run);
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') sync();
    };

    const timer = setTimeout(sync, SAVE_DELAY_MS);
    window.addEventListener('online', sync);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener('online', sync);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [account, state, onRemote]);

  const connect = async () => {
    setSignInError(null);
    try {
      setAccount(await signIn(account?.email));
      setProblem(null);
    } catch (error) {
      console.error(error);
      setSignInError(explainSignIn(error));
      setProblem('signin');
    }
  };

  const disconnect = () => {
    setAccount(null);
    setProblem(null);
    setSignInError(null);
    setSavedAt(null);
  };

  return { email: account?.email, problem, signInError, savedAt, connect, disconnect };
}
