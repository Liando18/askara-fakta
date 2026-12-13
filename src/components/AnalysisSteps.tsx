import { Check, Loader2 } from 'lucide-react';

interface AnalysisStepsProps {
  done: string[];
  current: string | null;
}

export function AnalysisSteps({ done, current }: AnalysisStepsProps) {
  if (!current && done.length === 0) return null;

  return (
    <ol className="mt-4 space-y-1.5" aria-live="polite">
      {done.map((step) => (
        <li key={step} className="flex items-center gap-2 text-sm text-ink-2">
          <Check className="h-4 w-4 shrink-0 text-fakta" aria-hidden="true" />
          {step}
        </li>
      ))}
      {current && (
        <li className="flex items-center gap-2 text-sm font-medium text-ink">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-brand-ink" aria-hidden="true" />
          {current}
        </li>
      )}
    </ol>
  );
}
