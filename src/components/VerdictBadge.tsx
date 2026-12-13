import { CircleCheck, CircleX, TriangleAlert } from 'lucide-react';
import type { Verdict } from '../types';
import { cn, VERDICT_LABEL } from '../lib/utils';

const TONE: Record<Verdict, { cls: string; Icon: typeof CircleCheck }> = {
  fakta: { cls: 'bg-fakta-soft text-fakta', Icon: CircleCheck },
  'perlu-verifikasi': { cls: 'bg-perlu-soft text-perlu', Icon: TriangleAlert },
  hoaks: { cls: 'bg-hoaks-soft text-hoaks', Icon: CircleX },
};

interface VerdictBadgeProps {
  verdict: Verdict;
  size?: 'sm' | 'md';
  className?: string;
}

export function VerdictBadge({ verdict, size = 'md', className }: VerdictBadgeProps) {
  const { cls, Icon } = TONE[verdict];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-semibold',
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm',
        cls,
        className,
      )}
    >
      <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden="true" />
      {VERDICT_LABEL[verdict]}
    </span>
  );
}
