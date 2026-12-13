import type { AnalysisResult, ChatMessage, ImageMeta, ToolKind } from '../types';
import { hostnameOf, normalizeUrl, uid } from '../lib/utils';
import {
  AiError,
  BASE_RULES,
  complete,
  JSON_SCHEMA_HINT,
  parseVerdict,
  type AiVerdict,
  type ChatTurn,
  type MessagePart,
  streamComplete,
} from './openrouter';

export { HAS_API_KEY } from './openrouter';

export type StepReporter = (step: string) => void;

export interface ChatReply {
  answer: string;
  result?: AnalysisResult;
  model: string;
}

const CHAT_SYSTEM = `${BASE_RULES}
Tugas: menilai klaim yang ditanyakan pengguna.
- Jika pesan pengguna bukan klaim yang bisa diperiksa (sapaan, terima kasih, pertanyaan tentang cara pakai), isi "isClaim": false dan jawab singkat di "answer".
- "answer": penjelasan 2 sampai 4 kalimat yang mudah dipahami orang awam.
- "title": klaim utama yang sedang dinilai, ditulis sebagai pernyataan singkat.
${JSON_SCHEMA_HINT}`;

const IMAGE_SYSTEM = `${BASE_RULES}
Tugas: memeriksa sebuah gambar (tangkapan layar, foto, atau infografis).
- Baca teks yang terlihat di dalam gambar dan jelaskan isinya di "answer".
- Nilai apakah isinya menyesatkan, hasil suntingan, atau dipakai di luar konteks.
- "title": ringkasan isi gambar dalam satu kalimat.
- "answer": apa yang terlihat di gambar dan apa artinya, 2 sampai 4 kalimat.
${JSON_SCHEMA_HINT}`;

const LINK_SYSTEM = `${BASE_RULES}
Tugas: memeriksa sebuah tautan.
- Kamu menerima URL dan, bila berhasil diambil, isi halamannya.
- Periksa domain, enkripsi, bahasa judul, dan kesesuaian isi dengan sumber resmi.
- "title": pokok halaman atau klaim utamanya.
- "answer": ringkasan isi halaman dan alasan putusannya, 2 sampai 4 kalimat.
${JSON_SCHEMA_HINT}`;

function toResult(kind: ToolKind, input: string, ai: AiVerdict, model: string, steps?: string[]): AnalysisResult {
  return {
    id: uid('res'),
    kind,
    input,
    title: ai.title,
    verdict: ai.verdict,
    confidence: ai.confidence,
    summary: ai.summary || ai.answer,
    findings: ai.findings,
    sources: ai.sources,
    steps,
    model,
    checkedAt: new Date().toISOString(),
  };
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

/**
 * Meminta verdict terstruktur. Bila jawaban pertama bukan JSON valid, sistem meminta model
 * mengirim ulang sekali sebelum menyerah.
 */
async function askVerdict(
  system: string,
  messages: ChatTurn[],
  vision = false,
): Promise<{ ai: AiVerdict; model: string }> {
  const first = await complete({ system, messages, vision });
  try {
    return { ai: parseVerdict(first.content), model: first.model };
  } catch {
    const retry = await complete({
      system,
      vision,
      maxTokens: 2600,
      messages: [
        ...messages,
        { role: 'assistant', content: first.content.slice(0, 1500) },
        { role: 'user', content: 'Jawabanmu bukan JSON valid. Kirim ulang HANYA objek JSON sesuai skema, tanpa teks lain.' },
      ],
    });
    try {
      return { ai: parseVerdict(retry.content), model: retry.model };
    } catch {
      throw new AiError('Jawaban AI terputus sebelum selesai. Coba kirim ulang.');
    }
  }
}

/* ── Chatbot ──────────────────────────────────────────────────── */

/** Mengambil isi kolom "answer" dari JSON yang masih setengah jadi, untuk ditampilkan saat streaming. */
function partialAnswer(raw: string): string {
  const match = raw.match(/"answer"\s*:\s*"((?:[^"\\]|\\.)*)/);
  if (!match) return '';
  return match[1]
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, ' ')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

export async function askChat(
  history: ChatMessage[],
  question: string,
  onPartial?: (text: string) => void,
): Promise<ChatReply> {
  const context: ChatTurn[] = history.slice(-6).map((message) => ({
    role: message.role,
    content: message.content,
  }));

  const messages: ChatTurn[] = [...context, { role: 'user', content: question }];
  const streamed = await streamComplete({
    system: CHAT_SYSTEM,
    messages,
    onText: onPartial ? (raw) => onPartial(partialAnswer(raw)) : undefined,
  });

  let ai: AiVerdict;
  let model = streamed.model;
  try {
    ai = parseVerdict(streamed.content);
  } catch {
    const retry = await complete({ system: CHAT_SYSTEM, messages, maxTokens: 2600 });
    try {
      ai = parseVerdict(retry.content);
    } catch {
      throw new AiError('Jawaban AI terputus sebelum selesai. Coba kirim ulang.');
    }
    model = retry.model;
  }
  if (!ai.isClaim) return { answer: ai.answer, model };

  return {
    answer: ai.answer,
    model,
    result: toResult('chat', question.trim(), ai, model),
  };
}

/* ── Cek gambar ───────────────────────────────────────────────── */

async function fileToDataUrl(file: File, maxSide = 1024): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Gambar tidak dapat diproses di peramban ini.');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  return canvas.toDataURL('image/jpeg', 0.82);
}

export async function analyzeImage(file: File, meta: ImageMeta, onStep?: StepReporter): Promise<AnalysisResult> {
  onStep?.('Menyiapkan gambar');
  const dataUrl = await fileToDataUrl(file);

  onStep?.('Mengirim gambar ke model AI');
  const parts: MessagePart[] = [
    {
      type: 'text',
      text: `Periksa gambar berikut. Nama berkas: ${file.name}. Ukuran asli: ${meta.width} × ${meta.height} piksel.`,
    },
    { type: 'image_url', image_url: { url: dataUrl } },
  ];

  const { ai, model } = await askVerdict(IMAGE_SYSTEM, [{ role: 'user', content: parts }], true);

  onStep?.('Menyusun hasil');
  await wait(250);

  return toResult('gambar', `${file.name} · ${meta.width} × ${meta.height}`, ai, model, [
    'Menyiapkan gambar',
    'Mengirim gambar ke model AI',
    'Menyusun hasil',
  ]);
}

/* ── Cek link ─────────────────────────────────────────────────── */

/** Mengambil teks halaman lewat pembaca publik. Gagal bila situs memblokir atau tidak terjangkau. */
async function readPageText(url: string): Promise<string | null> {
  try {
    // Dibatasi 7 detik: lebih baik menganalisis alamatnya saja daripada menunggu lama.
    const response = await fetch(`https://r.jina.ai/${url}`, {
      headers: { Accept: 'text/plain' },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return null;
    const text = await response.text();
    const cleaned = text
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return cleaned.length > 0 ? cleaned.slice(0, 6000) : null;
  } catch {
    return null;
  }
}

export async function analyzeLink(url: string, onStep?: StepReporter): Promise<AnalysisResult> {
  const target = normalizeUrl(url);
  const host = hostnameOf(target);

  onStep?.('Mengambil isi halaman');
  const pageText = await readPageText(target);

  onStep?.('Mengirim ke model AI');
  const instruction = pageText
    ? `Periksa tautan ${target} (domain ${host}). Berikut isi halaman yang berhasil diambil:\n\n${pageText}`
    : `Periksa tautan ${target} (domain ${host}). Isi halaman tidak berhasil diambil, jadi nilai berdasarkan alamat, nama domain, dan pola judulnya saja.`;

  const { ai, model } = await askVerdict(LINK_SYSTEM, [{ role: 'user', content: instruction }]);

  onStep?.('Menyusun hasil');
  await wait(250);

  return toResult('link', target, ai, model, ['Mengambil isi halaman', 'Mengirim ke model AI', 'Menyusun hasil']);
}
