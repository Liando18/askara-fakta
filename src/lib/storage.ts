import type { ChatMessage } from '../types';

const CHAT_KEY = 'askarafakta.percakapan';
const THEME_KEY = 'askarafakta.tema';

/* ── Percakapan (hanya selama tab terbuka) ────────────────────── */

export function loadChat(): ChatMessage[] {
  try {
    const raw = window.sessionStorage.getItem(CHAT_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as ChatMessage[]).map((message) => ({ ...message, streaming: false }));
  } catch {
    return [];
  }
}

export function saveChat(messages: ChatMessage[]): void {
  try {
    if (messages.length === 0) {
      window.sessionStorage.removeItem(CHAT_KEY);
      return;
    }
    const clean = messages.map((message) => ({ ...message, streaming: false }));
    window.sessionStorage.setItem(CHAT_KEY, JSON.stringify(clean));
  } catch {
    /* penyimpanan sesi penuh atau diblokir — percakapan tetap berjalan di memori */
  }
}

export function clearChat(): void {
  try {
    window.sessionStorage.removeItem(CHAT_KEY);
  } catch {
    /* abaikan */
  }
}

/* ── Tema ─────────────────────────────────────────────────────── */

export type Theme = 'light' | 'dark';

export function getInitialTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    /* abaikan */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* abaikan */
  }
}
