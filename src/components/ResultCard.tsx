import { useState } from 'react';
import { Check, CircleCheck, Copy, ExternalLink, Info, TriangleAlert } from 'lucide-react';
import type { AnalysisResult, Signal } from '../types';
import { formatDateTime, TOOL_LABEL, VERDICT_LABEL } from '../lib/utils';
import { ConfidenceMeter } from './ConfidenceMeter';
import { VerdictBadge } from './VerdictBadge';

const SIGNAL_ICON: Record<Signal, { Icon: typeof Info; cls: string; sr: string }> = {
  positif: { Icon: CircleCheck, cls: 'text-fakta', sr: 'mendukung' },
  netral: { Icon: Info, cls: 'text-ink-3', sr: 'netral' },
  negatif: { Icon: TriangleAlert, cls: 'text-hoaks', sr: 'meragukan' },
};

interface ResultCardProps {
  result: AnalysisResult;
  onRemove?: () => void;
}

function buildSummaryText(result: AnalysisResult): string {
  const lines = [
    `AskaraFakta — ${VERDICT_LABEL[result.verdict]}`,
    result.title,
    '',
    result.summary,
    '',
    `Tingkat keyakinan: ${result.confidence}%`,
    result.sources.length > 0 ? `Rujukan: ${result.sources.map((s) => s.url).join(' ')}` : '',
  ];
  return lines.filter((line, index) => line !== '' || index === 3).join('\n').trim();
}

export function ResultCard({ result, onRemove }: ResultCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const text = buildSummaryText(result);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <article className="card animate-rise overflow-hidden" aria-labelledby={`judul-${result.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
        <p className="text-xs font-medium text-ink-3">
          {TOOL_LABEL[result.kind]} · {formatDateTime(result.checkedAt)}
        </p>
        <VerdictBadge verdict={result.verdict} size="sm" />
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        <div className="space-y-2">
          <h3 id={`judul-${result.id}`} className="font-display text-xl leading-snug font-medium text-ink sm:text-2xl">
            {result.title}
          </h3>
          <p className="text-sm leading-relaxed text-ink-2">{result.summary}</p>
        </div>

        <ConfidenceMeter value={result.confidence} verdict={result.verdict} />

        {result.findings.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Dasar pemeriksaan</h4>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {result.findings.map((finding) => {
                const { Icon, cls, sr } = SIGNAL_ICON[finding.signal];
                return (
                  <li key={finding.label} className="flex gap-3 p-3">
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cls}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">
                        {finding.label}
                        <span className="sr-only"> ({sr})</span>
                      </p>
                      <p className="text-sm leading-relaxed text-ink-2">{finding.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {result.sources.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Rujukan</h4>
            <p className="text-xs leading-relaxed text-ink-3">
              Diberikan oleh model AI. Pastikan halamannya masih aktif sebelum dibuka.
            </p>
            <ul className="space-y-1.5">
              {result.sources.map((source) => (
                <li key={source.url + source.title}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-2 rounded-lg px-1 py-1 text-sm text-ink-2 transition-colors hover:text-brand-ink"
                  >
                    <ExternalLink
                      className="mt-0.5 h-4 w-4 shrink-0 text-ink-3 transition-colors group-hover:text-brand-ink"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block font-medium text-ink group-hover:text-brand-ink">{source.title}</span>
                      <span className="block text-xs text-ink-3">{source.publisher}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-xs text-ink-3">
            Analisis oleh Askara{result.model ? ` · model ${result.model}` : ''}. Hasil otomatis, tetap periksa sumber
            aslinya.
          </p>
          <div className="flex items-center gap-2">
            {onRemove && (
              <button type="button" onClick={onRemove} className="btn btn-ghost text-sm">
                Hapus
              </button>
            )}
            <button type="button" onClick={handleCopy} className="btn btn-secondary text-sm">
              {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? 'Tersalin' : 'Salin ringkasan'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
