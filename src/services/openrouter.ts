import type { Finding, Signal, Source, Verdict } from '../types';

const API_KEY = (import.meta.env.VITE_OPENROUTER_API_KEY as string | undefined)?.trim() ?? '';
const BASE_URL = 'https://openrouter.ai/api/v1';
const MODEL_OVERRIDE = (import.meta.env.VITE_OPENROUTER_MODEL as string | undefined)?.trim() ?? '';

/** Router OpenRouter yang otomatis memilih model gratis yang tersedia. */
const AUTO_FREE_MODEL = 'openrouter/free';

export const HAS_API_KEY = API_KEY.length > 0;

export class AiError extends Error {}

interface ModelInfo {
  id: string;
  context_length?: number;
  pricing?: Record<string, string>;
  architecture?: { input_modalities?: string[]; modality?: string };
}

export type MessagePart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string | MessagePart[];
}

export interface CompletionResult {
  content: string;
  model: string;
}

export interface AiVerdict {
  isClaim: boolean;
  answer: string;
  title: string;
  verdict: Verdict;
  confidence: number;
  summary: string;
  findings: Finding[];
  sources: Source[];
}

let modelsCache: ModelInfo[] | null = null;
let modelsRequest: Promise<ModelInfo[]> | null = null;

/**
 * Model gratis yang diukur paling cepat dan konsisten mengembalikan JSON.
 * Model penalaran berat (mis. flint, nemotron ultra) ditaruh di belakang karena butuh puluhan detik.
 */
const PREFERRED_TEXT = [
  'nvidia/nemotron-3.5-lightning:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'openrouter/free',
];

const PREFERRED_VISION = ['nvidia/nemotron-3.5-super-vl:free', 'openrouter/free'];

/** Batas token untuk penalaran agar jawaban tidak tertahan lama. */
const REASONING_BUDGET = 128;

function headers(): Record<string, string> {
  return {
    Authorization: `Bearer ${API_KEY}`,
    'HTTP-Referer': window.location.origin,
    'X-Title': 'AskaraFakta',
    'Content-Type': 'application/json',
  };
}

function isFree(model: ModelInfo): boolean {
  return Number(model.pricing?.prompt ?? 1) === 0 && Number(model.pricing?.completion ?? 1) === 0;
}

function acceptsImage(model: ModelInfo): boolean {
  const modalities = model.architecture?.input_modalities;
  if (Array.isArray(modalities)) return modalities.includes('image');
  return (model.architecture?.modality ?? '').includes('image');
}

async function fetchFreeModels(): Promise<ModelInfo[]> {
  if (modelsCache) return modelsCache;
  try {
    const response = await fetch(`${BASE_URL}/models`, { headers: headers() });
    if (!response.ok) return [];
    const data = (await response.json()) as { data?: ModelInfo[] };
    modelsCache = (data.data ?? []).filter(isFree);
    return modelsCache;
  } catch {
    return [];
  }
}

function listFreeModels(): Promise<ModelInfo[]> {
  if (!modelsRequest) modelsRequest = fetchFreeModels();
  return modelsRequest;
}

/** Memuat daftar model lebih awal supaya permintaan pertama tidak menunggu. */
export function warmUp(): void {
  void listFreeModels();
}

async function candidateModels(vision: boolean): Promise<string[]> {
  if (MODEL_OVERRIDE) return [MODEL_OVERRIDE];

  const free = await listFreeModels();
  const pool = free.filter((model) => (vision ? acceptsImage(model) : true));
  const available = new Set(pool.map((model) => model.id));

  const preferred = (vision ? PREFERRED_VISION : PREFERRED_TEXT).filter((id) => available.has(id) || id === AUTO_FREE_MODEL);
  const rest = pool
    .map((model) => model.id)
    .filter((id) => !preferred.includes(id))
    .sort((a, b) => {
      const modelA = pool.find((model) => model.id === a);
      const modelB = pool.find((model) => model.id === b);
      return (modelB?.context_length ?? 0) - (modelA?.context_length ?? 0);
    });

  return [...preferred, ...rest].slice(0, 5);
}

interface CompleteOptions {
  system: string;
  messages: ChatTurn[];
  vision?: boolean;
  maxTokens?: number;
}

interface StreamOptions extends CompleteOptions {
  /** Dipanggil setiap potongan teks masuk, berisi teks lengkap sejauh ini. */
  onText?: (text: string) => void;
}

function buildBody(model: string, { system, messages, maxTokens = 1600 }: CompleteOptions, stream: boolean) {
  return JSON.stringify({
    model,
    max_tokens: maxTokens,
    temperature: 0.2,
    reasoning: { max_tokens: REASONING_BUDGET },
    stream,
    messages: [{ role: 'system', content: system }, ...messages],
  });
}

function readStreamEvent(line: string): { delta?: string; model?: string; error?: string } | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith('data:')) return null;
  const payload = trimmed.slice(5).trim();
  if (!payload || payload === '[DONE]') return null;
  try {
    const json = JSON.parse(payload) as {
      model?: string;
      choices?: Array<{ delta?: { content?: string } }>;
      error?: { message?: string };
    };
    return { delta: json.choices?.[0]?.delta?.content, model: json.model, error: json.error?.message };
  } catch {
    return null;
  }
}

/**
 * Versi streaming: teks dikirim potongan demi potongan sehingga jawaban mulai terlihat
 * dalam hitungan detik, meski model masih menyusun bagian berikutnya.
 */
export async function streamComplete({ system, messages, vision = false, maxTokens = 1600, onText }: StreamOptions): Promise<CompletionResult> {
  if (!HAS_API_KEY) {
    throw new AiError('API key OpenRouter belum diatur. Isi VITE_OPENROUTER_API_KEY pada berkas .env.');
  }

  const candidates = await candidateModels(vision);
  let lastError = 'Tidak ada model gratis yang tersedia saat ini.';

  for (const model of candidates) {
    try {
      const response = await fetch(`${BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: headers(),
        body: buildBody(model, { system, messages, maxTokens }, true),
        signal: AbortSignal.timeout(45000),
      });

      if (!response.ok || !response.body) {
        lastError = response.status === 429 ? 'Batas permintaan model gratis tercapai. Coba lagi beberapa saat.' : `Model ${model} gagal (${response.status}).`;
        continue;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let content = '';
      let usedModel = model;
      let failure: string | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const event = readStreamEvent(line);
          if (!event) continue;
          if (event.error) {
            failure = event.error;
            break;
          }
          if (event.model) usedModel = event.model;
          if (event.delta) {
            content += event.delta;
            onText?.(content);
          }
        }
        if (failure) break;
      }

      if (failure) {
        lastError = failure;
        continue;
      }
      if (!content.trim()) {
        lastError = `Model ${model} tidak mengembalikan jawaban.`;
        continue;
      }

      return { content, model: usedModel };
    } catch (cause) {
      lastError = cause instanceof Error ? cause.message : 'Koneksi ke OpenRouter gagal.';
    }
  }

  throw new AiError(lastError);
}

/**
 * Mengirim permintaan ke OpenRouter. Model pertama yang berhasil dipakai; bila gagal,
 * sistem mencoba model gratis lain secara otomatis.
 */
export async function complete({ system, messages, vision = false, maxTokens = 1600 }: CompleteOptions): Promise<CompletionResult> {
  if (!HAS_API_KEY) {
    throw new AiError('API key OpenRouter belum diatur. Isi VITE_OPENROUTER_API_KEY pada berkas .env.');
  }

  const candidates = await candidateModels(vision);
  let lastError = 'Tidak ada model gratis yang tersedia saat ini.';

  for (const model of candidates) {
    try {
      const response = await fetch(`${BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: headers(),
        body: buildBody(model, { system, messages, maxTokens }, false),
        signal: AbortSignal.timeout(30000),
      });

      if (!response.ok) {
        const detail = (await response.text()).slice(0, 200);
        lastError = response.status === 429 ? 'Batas permintaan model gratis tercapai. Coba lagi beberapa saat.' : `Model ${model} gagal (${response.status}). ${detail}`;
        continue;
      }

      const data = (await response.json()) as {
        model?: string;
        choices?: Array<{ message?: { content?: string | null } }>;
        error?: { message?: string };
      };

      if (data.error?.message) {
        lastError = data.error.message;
        continue;
      }

      const content = data.choices?.[0]?.message?.content ?? '';
      if (!content.trim()) {
        lastError = `Model ${model} tidak mengembalikan jawaban.`;
        continue;
      }

      return { content, model: data.model ?? model };
    } catch (cause) {
      lastError = cause instanceof Error ? cause.message : 'Koneksi ke OpenRouter gagal.';
    }
  }

  throw new AiError(lastError);
}

/* ── Parsing jawaban model ────────────────────────────────────── */

const VERDICTS: Verdict[] = ['fakta', 'perlu-verifikasi', 'hoaks'];
const SIGNALS: Signal[] = ['positif', 'netral', 'negatif'];

function extractJson(raw: string): Record<string, unknown> {
  const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end <= start) {
    throw new AiError('Jawaban model tidak berbentuk JSON. Coba kirim ulang.');
  }
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    throw new AiError('Jawaban model tidak dapat dibaca. Coba kirim ulang.');
  }
}

function asText(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : fallback;
}

function asFindings(value: unknown): Finding[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const entry = item as Record<string, unknown>;
      const signal = SIGNALS.includes(entry.signal as Signal) ? (entry.signal as Signal) : 'netral';
      return { label: asText(entry.label, 'Temuan'), detail: asText(entry.detail), signal };
    })
    .filter((finding) => finding.detail !== '')
    .slice(0, 6);
}

/** Domain yang boleh dipakai sebagai rujukan. URL di luar daftar ini dibuang untuk menghindari tautan karangan. */
const CREDIBLE_HOSTS = [
  /(^|\.)go\.id$/,
  /(^|\.)ac\.id$/,
  /(^|\.)who\.int$/,
  /(^|\.)un\.org$/,
  /(^|\.)turnbackhoax\.id$/,
  /(^|\.)cekfakta\.com$/,
  /(^|\.)mafindo\.or\.id$/,
  /(^|\.)kompas\.com$/,
  /(^|\.)detik\.com$/,
  /(^|\.)tempo\.co$/,
  /(^|\.)tirto\.id$/,
  /(^|\.)antaranews\.com$/,
  /(^|\.)cnnindonesia\.com$/,
  /(^|\.)bbc\.com$/,
  /(^|\.)reuters\.com$/,
  /(^|\.)theconversation\.com$/,
];

function isCredibleUrl(url: string): boolean {
  if (!/^https?:\/\//i.test(url)) return false;
  const host = hostnameOfSafe(url);
  return CREDIBLE_HOSTS.some((pattern) => pattern.test(host));
}

function asSources(value: unknown): Source[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const entry = item as Record<string, unknown>;
      const url = asText(entry.url);
      return {
        title: asText(entry.title, 'Rujukan'),
        publisher: asText(entry.publisher, hostnameOfSafe(url)),
        url,
      };
    })
    .filter((source) => isCredibleUrl(source.url))
    .slice(0, 5);
}

function hostnameOfSafe(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function parseVerdict(raw: string): AiVerdict {
  const data = extractJson(raw);
  const verdict = VERDICTS.includes(data.verdict as Verdict) ? (data.verdict as Verdict) : 'perlu-verifikasi';
  const confidenceRaw = Number(data.confidence);
  const confidence = Number.isFinite(confidenceRaw) ? Math.max(0, Math.min(100, Math.round(confidenceRaw))) : 50;
  const summary = asText(data.summary, asText(data.answer));

  return {
    isClaim: data.isClaim !== false,
    answer: asText(data.answer, summary),
    title: asText(data.title, 'Klaim yang diperiksa'),
    verdict,
    confidence,
    summary,
    findings: asFindings(data.findings),
    sources: asSources(data.sources),
  };
}

export const JSON_SCHEMA_HINT = `Jawab HANYA JSON valid tanpa teks lain, dengan bentuk:
{
  "isClaim": boolean,
  "answer": string,
  "title": string,
  "verdict": "fakta" | "perlu-verifikasi" | "hoaks",
  "confidence": number,
  "summary": string,
  "findings": [{ "label": string, "detail": string, "signal": "positif" | "netral" | "negatif" }],
  "sources": [{ "title": string, "publisher": string, "url": string }]
}`;

export const BASE_RULES = `Kamu Askara, asisten pemeriksa informasi di aplikasi AskaraFakta. Tulis dalam bahasa Indonesia yang lugas.
Aturan:
- "verdict": "fakta" bila didukung bukti, "perlu-verifikasi" bila belum jelas, "hoaks" bila bertentangan dengan bukti atau menunjukkan ciri konten palsu.
- "confidence": 0 sampai 100, seberapa yakin kamu pada putusan itu.
- "findings": 2 sampai 4 dasar pemeriksaan yang konkret.
- "sources": hanya cantumkan URL yang benar-benar ada dari domain lembaga resmi (.go.id, who.int), lembaga cek fakta (turnbackhoax.id, cekfakta.com), atau media nasional besar. Jangan mengarang URL. Jika tidak yakin, kosongkan array.`;
