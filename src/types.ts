export type Verdict = 'fakta' | 'perlu-verifikasi' | 'hoaks';

export type ToolKind = 'chat' | 'gambar' | 'link';

export type Signal = 'positif' | 'netral' | 'negatif';

export interface Source {
  title: string;
  publisher: string;
  url: string;
  note?: string;
}

export interface Finding {
  label: string;
  detail: string;
  signal: Signal;
}

export interface AnalysisResult {
  id: string;
  kind: ToolKind;
  /** Ringkasan input yang diperiksa (teks klaim, nama berkas, atau URL). */
  input: string;
  /** Klaim atau pokok temuan utama. */
  title: string;
  verdict: Verdict;
  /** 0–100, tingkat keyakinan sistem terhadap putusannya. */
  confidence: number;
  summary: string;
  findings: Finding[];
  sources: Source[];
  checkedAt: string;
  /** Langkah pemeriksaan yang dijalankan (khusus gambar & link). */
  steps?: string[];
  /** Model AI yang dipakai untuk pemeriksaan ini. */
  model?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  result?: AnalysisResult;
  /** Teks yang sedang diketik (efek mengetik), undefined bila selesai. */
  streaming?: boolean;
}

export interface ImageMeta {
  name: string;
  size: number;
  width: number;
  height: number;
  type: string;
}
