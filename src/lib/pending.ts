import type { ToolKind } from '../types';

/**
 * Menyimpan input awal dari beranda untuk dipakai alat tujuan satu kali.
 * Alat membaca dan mengosongkannya saat dipasang, sehingga tidak terkirim berulang.
 */
let pending: { tool: ToolKind; value: string } | null = null;

export function setPendingInput(tool: ToolKind, value: string): void {
  pending = { tool, value };
}

export function takePendingInput(tool: ToolKind): string {
  if (!pending || pending.tool !== tool) return '';
  const { value } = pending;
  pending = null;
  return value;
}
