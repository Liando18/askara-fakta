import type { Verdict } from '../types';

/** Warna batang meter sesuai putusan. */
export function verdictAccentClass(verdict: Verdict): string {
  if (verdict === 'fakta') return 'bg-fakta';
  if (verdict === 'perlu-verifikasi') return 'bg-perlu';
  return 'bg-hoaks';
}
