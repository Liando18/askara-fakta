import { useEffect, useRef, useState } from 'react';
import { FileImage, Loader2, ScanSearch, Upload } from 'lucide-react';
import type { AnalysisResult, ImageMeta } from '../types';
import { analyzeImage, HAS_API_KEY } from '../services/api';
import { SAMPLE_IMAGES, type SampleImage } from '../data/samples';
import { formatBytes } from '../lib/utils';
import { AnalysisSteps } from './AnalysisSteps';
import { ResultCard } from './ResultCard';

const MAX_SIZE = 10 * 1024 * 1024;
const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

interface StepState {
  done: string[];
  current: string | null;
}

function readDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('Berkas gambar tidak dapat dibaca.'));
    img.src = url;
  });
}

export function ImageCheck() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [meta, setMeta] = useState<ImageMeta | null>(null);
  const [dragging, setDragging] = useState(false);
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<StepState>({ done: [], current: null });
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function selectFile(next: File) {
    setError(null);
    setResult(null);

    if (!ACCEPTED.includes(next.type)) {
      setError('Format tidak didukung. Gunakan berkas PNG, JPG, WEBP, atau GIF.');
      return;
    }
    if (next.size > MAX_SIZE) {
      setError(`Ukuran berkas ${formatBytes(next.size)} melebihi batas 10 MB.`);
      return;
    }

    const url = URL.createObjectURL(next);
    try {
      const { width, height } = await readDimensions(url);
      setPreview((current) => {
        if (current) URL.revokeObjectURL(current);
        return url;
      });
      setFile(next);
      setMeta({ name: next.name, size: next.size, width, height, type: next.type });
    } catch (cause) {
      URL.revokeObjectURL(url);
      setError(cause instanceof Error ? cause.message : 'Berkas gambar tidak dapat dibaca.');
    }
  }

  async function loadSample(sample: SampleImage) {
    setError(null);
    try {
      const response = await fetch(sample.src);
      const blob = await response.blob();
      const name = sample.src.split('/').pop() ?? 'contoh.png';
      await selectFile(new File([blob], name, { type: blob.type || 'image/png' }));
    } catch {
      setError('Contoh gambar tidak dapat dimuat.');
    }
  }

  async function runAnalysis() {
    if (!file || !meta || running) return;
    setRunning(true);
    setError(null);
    setResult(null);
    setSteps({ done: [], current: null });

    try {
      const analysis = await analyzeImage(file, meta, (step) => {
        setSteps((current) => ({
          done: current.current ? [...current.done, current.current] : current.done,
          current: step,
        }));
      });
      setSteps((current) => ({ done: [...current.done, current.current ?? ''], current: null }));
      setResult(analysis);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Pemeriksaan gambar gagal.');
    } finally {
      setRunning(false);
    }
  }

  function reset() {
    setFile(null);
    setMeta(null);
    setResult(null);
    setError(null);
    setSteps({ done: [], current: null });
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <section className="space-y-4" aria-label="Cek gambar">
      <div className="card p-4 sm:p-5">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-medium text-ink">Cek gambar</h2>
          <p className="text-sm text-ink-2">
            Unggah tangkapan layar atau foto yang diterima. Askara membaca teks di dalam gambar, menilai isinya, dan
            mencari tanda penyuntingan.
          </p>
        </div>

        {!file ? (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              const dropped = event.dataTransfer.files?.[0];
              if (dropped) void selectFile(dropped);
            }}
            className={`mt-4 rounded-xl border border-dashed p-6 text-center transition-colors sm:p-10 ${
              dragging ? 'border-brand bg-brand-soft' : 'border-line-strong bg-surface-2/60'
            }`}
          >
            <FileImage className="mx-auto h-8 w-8 text-ink-3" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-ink">Tarik gambar ke sini, atau pilih dari perangkat</p>
            <p className="mt-1 text-xs text-ink-3">PNG, JPG, WEBP, atau GIF · maksimal 10 MB</p>
            <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-secondary mt-4">
              <Upload className="h-4 w-4" aria-hidden="true" />
              Pilih gambar
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <figure className="overflow-hidden rounded-xl border border-line bg-surface-2">
              {preview && <img src={preview} alt={`Pratinjau ${meta?.name ?? 'gambar'}`} className="max-h-72 w-full object-contain" />}
              <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs text-ink-2">
                <span className="truncate font-medium text-ink">{meta?.name}</span>
                <span className="tabular-nums">
                  {meta ? `${meta.width} × ${meta.height} · ${formatBytes(meta.size)}` : ''}
                </span>
              </figcaption>
            </figure>

            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => void runAnalysis()} className="btn btn-primary" disabled={running || !HAS_API_KEY}>
                {running ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ScanSearch className="h-4 w-4" aria-hidden="true" />}
                {running ? 'Memeriksa…' : 'Periksa gambar'}
              </button>
              <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-secondary" disabled={running}>
                Ganti gambar
              </button>
              <button type="button" onClick={reset} className="btn btn-ghost" disabled={running}>
                Hapus
              </button>
            </div>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="sr-only"
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (chosen) void selectFile(chosen);
          }}
        />

        <div className="mt-5 space-y-2">
          <p className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Belum punya gambar? Coba contoh</p>
          <ul className="grid gap-2 sm:grid-cols-3">
            {SAMPLE_IMAGES.map((sample) => (
              <li key={sample.id}>
                <button
                  type="button"
                  onClick={() => void loadSample(sample)}
                  disabled={running || !HAS_API_KEY}
                  className="group flex w-full items-center gap-3 rounded-xl border border-line p-2 text-left transition-colors hover:border-line-strong hover:bg-surface-2 disabled:opacity-60"
                >
                  <img
                    src={`${sample.src.replace(/\.png$/, '')}-160.webp`}
                    srcSet={`${sample.src.replace(/\.png$/, '')}-160.webp 160w, ${sample.src.replace(/\.png$/, '')}-320.webp 320w`}
                    sizes="56px"
                    width={160}
                    height={110}
                    loading="lazy"
                    decoding="async"
                    alt=""
                    className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-ink">{sample.label}</span>
                    <span className="block text-xs leading-snug text-ink-3">{sample.caption}</span>
                  </span>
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
