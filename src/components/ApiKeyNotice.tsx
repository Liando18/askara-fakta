import { KeyRound } from 'lucide-react';
import { HAS_API_KEY } from '../services/api';

export function ApiKeyNotice() {
  if (HAS_API_KEY) return null;
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-xl border border-perlu/40 bg-perlu-soft px-4 py-3 text-sm leading-relaxed text-ink"
    >
      <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-perlu" aria-hidden="true" />
      <p>
        <strong className="font-semibold">API key OpenRouter belum diatur.</strong> Tambahkan{' '}
        <code className="rounded bg-surface px-1 py-0.5 text-xs">VITE_OPENROUTER_API_KEY</code> pada berkas{' '}
        <code className="rounded bg-surface px-1 py-0.5 text-xs">.env</code>, lalu jalankan ulang server.
      </p>
    </div>
  );
}
