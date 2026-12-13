import { useRef } from 'react';
import { Image as ImageIcon, Link2, Lock, MessageSquare } from 'lucide-react';
import type { ToolKind } from '../types';
import { hrefFor, navigate, useRoute } from '../lib/router';
import { ApiKeyNotice } from './ApiKeyNotice';
import { ChatPanel } from './ChatPanel';
import { ImageCheck } from './ImageCheck';
import { LinkCheck } from './LinkCheck';

const TABS: Array<{ id: ToolKind; label: string; hint: string; Icon: typeof MessageSquare }> = [
  { id: 'chat', label: 'Askara', hint: 'Asisten AI', Icon: MessageSquare },
  { id: 'gambar', label: 'Cek gambar', hint: 'Unggah foto', Icon: ImageIcon },
  { id: 'link', label: 'Cek link', hint: 'Tempel tautan', Icon: Link2 },
];

const TIPS = [
  'Cari sumber pertama yang mengunggah, bukan akun yang meneruskan.',
  'Waspadai judul yang mendesak dan meminta segera menyebarkan.',
  'Bandingkan dengan lembaga resmi yang berwenang atas topik itu.',
];

const PRIVACY = [
  'Tanpa login dan tanpa akun.',
  'Percakapan dengan Askara hanya hidup selama tab ini terbuka.',
  'Hasil cek gambar dan link tidak disimpan setelah halaman ditutup.',
];

function isToolKind(value: string | undefined): value is ToolKind {
  return value === 'chat' || value === 'gambar' || value === 'link';
}

export function CekView() {
  const route = useRoute();
  const active: ToolKind = isToolKind(route.params.alat) ? route.params.alat : 'chat';
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function selectTab(tool: ToolKind, focus = false) {
    navigate(hrefFor('cek', { alat: tool }));
    if (focus) {
      window.requestAnimationFrame(() => {
        tabRefs.current[TABS.findIndex((tab) => tab.id === tool)]?.focus();
      });
    }
  }

  function onTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const last = TABS.length - 1;
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? last
          : event.key === 'ArrowRight'
            ? (index + 1) % TABS.length
            : (index - 1 + TABS.length) % TABS.length;
    selectTab(TABS[next].id, true);
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="max-w-2xl space-y-3">
        <p className="eyebrow">Ruang pemeriksaan</p>
        <h1 className="font-display text-3xl leading-tight font-medium text-ink sm:text-4xl">Cek fakta</h1>
        <p className="text-base leading-relaxed text-ink-2">
          Pilih alat sesuai bahan yang kamu punya: klaim dalam bentuk kalimat, gambar, atau tautan.
        </p>
      </div>

      <div className="mt-6 max-w-2xl">
        <ApiKeyNotice />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
        <div className="min-w-0">
          <div role="tablist" aria-label="Pilih alat pemeriksaan" className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
            {TABS.map((tab, index) => {
              const selected = tab.id === active;
              return (
                <button
                  key={tab.id}
                  ref={(element) => {
                    tabRefs.current[index] = element;
                  }}
                  role="tab"
                  type="button"
                  id={`tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={(event) => onTabKeyDown(event, index)}
                  className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center transition-colors active:scale-[0.98] sm:min-h-[48px] sm:flex-row sm:justify-start sm:gap-2 sm:px-4 sm:text-left ${
                    selected
                      ? 'border-brand bg-brand-soft text-ink'
                      : 'border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink'
                  }`}
                >
                  <tab.Icon className={`h-4 w-4 ${selected ? 'text-brand-ink' : 'text-ink-3'}`} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-[13px] leading-tight font-semibold sm:text-sm">{tab.label}</span>
                    <span className="hidden text-xs text-ink-3 sm:block">{tab.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} tabIndex={-1} className="mt-4">
            {active === 'chat' && <ChatPanel />}
            {active === 'gambar' && <ImageCheck />}
            {active === 'link' && <LinkCheck />}
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <section className="card p-4 sm:p-5" aria-labelledby="judul-tips">
            <h2 id="judul-tips" className="font-sans text-xs font-semibold tracking-wide text-ink-3 uppercase">
              Sebelum menyebarkan
            </h2>
            <ul className="mt-3 space-y-3">
              {TIPS.map((tip, index) => (
                <li key={tip} className="flex gap-3 text-sm leading-relaxed text-ink-2">
                  <span className="font-display text-base font-medium text-brand-ink">{index + 1}</span>
                  {tip}
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-4 sm:p-5" aria-labelledby="judul-privasi">
            <div className="flex items-center justify-between gap-2">
              <h2 id="judul-privasi" className="font-sans text-xs font-semibold tracking-wide text-ink-3 uppercase">
                Data dan privasi
              </h2>
              <Lock className="h-4 w-4 text-ink-3" aria-hidden="true" />
            </div>
            <ul className="mt-3 space-y-2.5">
              {PRIVACY.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-bright" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
