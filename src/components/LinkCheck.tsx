import { useEffect, useRef, useState } from 'react';
import { Link2, Loader2, Search } from 'lucide-react';
import type { AnalysisResult } from '../types';
import { analyzeLink, HAS_API_KEY } from '../services/api';
import { SAMPLE_LINKS } from '../data/samples';
import { takePendingInput } from '../lib/pending';
import { isValidUrl, normalizeUrl } from '../lib/utils';
import { AnalysisSteps } from './AnalysisSteps';
import { ResultCard } from './ResultCard';

export function LinkCheck() {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<{ done: string[]; current: string | null }>({ done: [], current: null });
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [initialUrl] = useState(() => takePendingInput('link'));
  const ranInitial = useRef(false);

  const trimmed = value.trim();
  const invalid = touched && trimmed !== '' && !isValidUrl(normalizeUrl(trimmed));

  async function run(target: string) {
    const normalized = normalizeUrl(target);
    if (!normalized) {
      setError('Masukkan tautan yang ingin diperiksa.');
      return;
    }
    if (!isValidUrl(normalized)) {
      setTouched(true);
      setError('Format tautan tidak valid. Contoh: https://www.bmkg.go.id/');
      return;
    }

    setRunning(true);
    setError(null);
    setResult(null);
    setSteps({ done: [], current: null });

    try {
      const analysis = await analyzeLink(normalized, (step) => {
        setSteps((current) => ({
          done: current.current ? [...current.done, current.current] : current.done,
          current: step,
        }));
      });
      setSteps((current) => ({ done: [...current.done, current.current ?? ''], current: null }));
      setResult(analysis);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Pemeriksaan tautan gagal.');
    } finally {
      setRunning(false);
    }
  }

  useEffect(() => {
    if (!initialUrl || ranInitial.current) return;
    ranInitial.current = true;
    setValue(initialUrl);
    void run(initialUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl]);

  return (
    <section className="space-y-4" aria-label="Cek link">
      <div className="card p-4 sm:p-5">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-medium text-ink">Cek link</h2>
          <p className="text-sm text-ink-2">
            Tempel tautan berita atau pesan yang mencurigakan. Askara memeriksa domain, enkripsi, bahasa judul, dan
            isi halamannya.
          </p>
        </div>

        <form
          className="mt-4 space-y-2"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void run(value);
          }}
        >
          <label htmlFor="link-input" className="block text-sm font-medium text-ink">
            Tautan yang ingin diperiksa
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
              <input
                id="link-input"
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  setError(null);
                }}
                onBlur={() => setTouched(true)}
                aria-invalid={invalid || undefined}
                aria-describedby="link-help"
                placeholder="https://contoh.com/berita/judul-artikel"
                className="field pl-9"
              />
            </div>
            <button type="submit" className="btn btn-primary sm:w-auto" disabled={running || !HAS_API_KEY}>
              {running ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
              {running ? 'Memeriksa…' : 'Periksa link'}
            </button>
          </div>
          <p id="link-help" className={`text-xs ${invalid ? 'text-hoaks' : 'text-ink-3'}`}>
            {invalid ? 'Format tautan tidak valid. Pastikan diawali http:// atau https://.' : 'Boleh tanpa awalan https://, sistem akan menambahkannya otomatis.'}
          </p>
        </form>

        <div className="mt-5 space-y-2">
          <p className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Contoh tautan</p>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SAMPLE_LINKS.map((sample) => (
              <li key={sample.url} className="min-w-0">
                <button
                  type="button"
                  disabled={running || !HAS_API_KEY}
                  onClick={() => {
                    setValue(sample.url);
                    setTouched(false);
                    void run(sample.url);
                  }}
                  className="flex w-full flex-col gap-1 rounded-xl border border-line p-3 text-left transition-colors hover:border-line-strong hover:bg-surface-2 disabled:opacity-60"
                >
                  <span className="text-sm font-medium text-ink">{sample.label}</span>
                  <span className="truncate text-xs text-brand-ink">{sample.url}</span>
                  <span className="text-xs text-ink-3">{sample.note}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-hoaks/40 bg-hoaks-soft px-3 py-2 text-sm text-hoaks">
            {error}
          </p>
        )}

        <AnalysisSteps done={steps.done} current={steps.current} />
      </div>

      {result && <ResultCard result={result} />}
    </section>
  );
}
