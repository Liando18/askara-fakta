import type { Verdict } from '../types';
import { verdictAccentClass } from '../lib/verdict';

interface ConfidenceMeterProps {
  value: number;
  verdict: Verdict;
  label?: string;
}

export function ConfidenceMeter({ value, verdict, label = 'Tingkat keyakinan' }: ConfidenceMeterProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs font-medium text-ink-2">{label}</span>
        <span className="text-sm font-semibold tabular-nums text-ink">{clamped}%</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${clamped} persen`}
        className="h-2 w-full overflow-hidden rounded-full bg-surface-2"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${verdictAccentClass(verdict)}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
