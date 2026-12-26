import type { SyncedState } from './merge';

const CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '';
/** Приложение видит только файлы, которые само создало */
const SCOPE = 'https://www.googleapis.com/auth/drive.file';
const FOLDER_NAME = 'Tonix';
const FOLDER_TYPE = 'application/vnd.google-apps.folder';
const FILE_NAME = 'tonix.json';
const FILE_TYPE = 'application/json';
const FILE_VERSION = 1;
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';

export const driveConfigured = CLIENT_ID !== '';

export interface DriveAccount {
  email: string;
  token: string;
  expiresAt: number;
}

export interface DriveFile {
  id: string;
  state: SyncedState;
}

export class SignInRequired extends Error {}

interface TokenResponse {
  access_token: string;
  expires_in: string | number;
  error?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient(config: {
            client_id: string;
            scope: string;
            prompt: string;
            login_hint?: string;
            callback: (response: TokenResponse) => void;
            error_callback: (error: unknown) => void;
          }): { requestAccessToken(): void };
        };
      };
    };
  }
}

let script: Promise<void> | undefined;

/** Вызывай заранее: если грузить скрипт после нажатия, Safari заблокирует окно входа */
export function loadGoogle() {
  script ??= new Promise<void>((resolve, reject) => {
    const element = document.createElement('script');
    element.src = 'https://accounts.google.com/gsi/client';
    element.onload = () => resolve();
    element.onerror = () => {
      script = undefined;
      element.remove();
      reject(new Error('Не загрузился вход Google'));
    };
    document.head.append(element);
  });
  return script;
}

export async function signIn(email?: string): Promise<DriveAccount> {
  await loadGoogle();
  const response = await new Promise<TokenResponse>((resolve, reject) => {
    window
      .google!.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPE,
        prompt: email ? '' : 'select_account',
        login_hint: email,
        callback: (result) => (result.error ? reject(new Error(result.error)) : resolve(result)),
        error_callback: reject,
      })
      .requestAccessToken();
  });
  const token = response.access_token;
  const about = await request(token, `${API}/about?fields=user(emailAddress)`);
  const { user } = (await about.json()) as { user: { emailAddress: string } };
  return {
    email: user.emailAddress,
    token,
    expiresAt: Date.now() + Number(response.expires_in) * 1000,
  };
}

export function explainSignIn(error: unknown) {
  const { type, message = '' } = error as { type?: string; message?: string };
  if (type === 'popup_closed') return 'Окно Google закрылось до конца входа.';
  if (type === 'popup_failed_to_open') return 'Браузер заблокировал окно Google. Разреши всплывающие окна.';
  if (message === 'access_denied') return 'Google не получил разрешение на доступ к диску.';
  if (/SERVICE_DISABLED|accessNotConfigured/.test(message)) {
    return 'В проекте Google Cloud не включён Google Drive API.';
  }
  if (/SCOPE_INSUFFICIENT|insufficientPermissions/.test(message)) {
    return 'Нет доступа к диску. Войди ещё раз и отметь доступ к Google Drive.';
  }
  return `Причина: ${(message || type || 'неизвестна').slice(0, 200)}`;
}

async function request(token: string, url: string, init: RequestInit = {}) {
  const response = await fetch(url, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) throw new SignInRequired();
  if (!response.ok) throw new Error(`Google Drive ${response.status}: ${await response.text()}`);
  return response;
}

/** Два устройства могли создать по файлу: все берут самый старый, и данные сходятся в нём */
async function findOldest(token: string, type: string) {
  const query = new URLSearchParams({
    q: `trashed = false and mimeType = '${type}'`,
    orderBy: 'createdTime',
    pageSize: '1',
    fields: 'files(id)',
  });
  const list = await request(token, `${API}/files?${query}`);
  const { files } = (await list.json()) as { files: { id: string }[] };
  return files.at(0)?.id;
}

async function openFolder(token: string) {
  const found = await findOldest(token, FOLDER_TYPE);
  if (found) return found;
  const created = await request(token, `${API}/files?fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: FOLDER_NAME, mimeType: FOLDER_TYPE }),
  });
  return ((await created.json()) as { id: string }).id;
}

export async function download(token: string): Promise<DriveFile | null> {
  const id = await findOldest(token, FILE_TYPE);
  if (!id) return null;
  const content = await request(token, `${API}/files/${id}?alt=media`, { cache: 'no-store' });
  const { version, ...state } = (await content.json()) as SyncedState & { version: number };
  // Чужой формат нельзя объединять: следующая запись испортила бы файл
  if (
    version !== FILE_VERSION ||
    ![state.habits, state.sets, state.exercises, state.inventory?.dumbbells].every(Array.isArray)
  ) {
    throw new Error(`${FILE_NAME}: неизвестный формат`);
  }
  return { id, state };
}

export async function upload(token: string, state: SyncedState, id?: string) {
  const content = JSON.stringify({ version: FILE_VERSION, ...state }, null, 2);
  if (id) {
    await request(token, `${UPLOAD}/${id}?uploadType=media`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: content,
    });
    return;
  }
  const metadata = { name: FILE_NAME, mimeType: FILE_TYPE, parents: [await openFolder(token)] };
  const boundary = crypto.randomUUID();
  const part = (body: string) =>
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${body}\r\n`;
  await request(token, `${UPLOAD}?uploadType=multipart`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body: `${part(JSON.stringify(metadata))}${part(content)}--${boundary}--`,
  });
}
