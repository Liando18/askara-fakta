import { useState } from 'react';
import { ArrowRight, Info, TriangleAlert } from 'lucide-react';
import { hrefFor, navigate } from '../lib/router';
import { setPendingInput } from '../lib/pending';
import { ConfidenceMeter } from './ConfidenceMeter';
import { Reveal, RevealItem } from './Reveal';
import { TeamSection } from './TeamSection';
import { TypewriterText } from './TypewriterText';
import { VerdictBadge } from './VerdictBadge';
import { Logo } from './Logo';

const TOOLS = [
  {
    number: '01',
    title: 'Askara',
    description:
      'Asisten AI Askara menilai klaim yang kamu tulis, lalu menjelaskan apakah didukung fakta, perlu dicek lagi, atau berindikasi hoaks.',
    href: hrefFor('cek', { alat: 'chat' }),
    cta: 'Tanya Askara',
  },
  {
    number: '02',
    title: 'Cek gambar',
    description:
      'Unggah tangkapan layar atau foto. Askara membaca teks di dalam gambar, menilai isinya, dan mencari tanda penyuntingan.',
    href: hrefFor('cek', { alat: 'gambar' }),
    cta: 'Unggah gambar',
  },
  {
    number: '03',
    title: 'Cek link',
    description:
      'Tempel tautan berita. Askara memeriksa domain, enkripsi, bahasa judul, dan isi halamannya.',
    href: hrefFor('cek', { alat: 'link' }),
    cta: 'Tempel tautan',
  },
];

const SCOPE = [
  {
    tool: 'Askara',
    checks: 'Klaim dalam bentuk kalimat, kata kunci, dan rujukan yang cocok',
    output: 'Penjelasan singkat dan daftar rujukan',
  },
  {
    tool: 'Cek gambar',
    checks: 'Teks di dalam gambar, isi klaim, dan tanda penyuntingan',
    output: 'Putusan dan dasar pemeriksaan',
  },
  {
    tool: 'Cek link',
    checks: 'Domain, enkripsi, struktur alamat, bahasa judul, isi halaman',
    output: 'Putusan dan rujukan pembanding',
  },
];

const HERO_PHRASES = ['Saring baru Sharing.', 'Cek dulu, baru sebar.', 'Kenali digitalmu.'];

const PREVIEW_FINDINGS = [
  'Tidak ada uji klinis yang mendukung klaim penyembuhan total.',
  'Memakai kata mutlak "semua virus", ciri khas klaim berlebihan.',
];

function looksLikeUrl(value: string): boolean {
  if (/\s/.test(value)) return false;
  if (/^https?:\/\//i.test(value)) return true;
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(value);
}

function HeroPreviewCard() {
  return (
    <div className="hidden animate-float lg:block">
      <div
        role="group"
        aria-label="Contoh hasil pemeriksaan"
        className="card tilt p-5 sm:p-6"
        onPointerMove={(event) => {
          if (event.pointerType !== 'mouse') return;
          const rect = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          event.currentTarget.style.setProperty('--tilt-x', `${(-y * 9).toFixed(2)}deg`);
          event.currentTarget.style.setProperty('--tilt-y', `${(x * 9).toFixed(2)}deg`);
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.setProperty('--tilt-x', '0deg');
          event.currentTarget.style.setProperty('--tilt-y', '0deg');
        }}
      >
        <p className="font-sans text-xs font-semibold tracking-wide text-ink-3 uppercase">Contoh hasil</p>
        <h2 className="mt-3 font-display text-xl leading-snug font-medium text-ink sm:text-2xl">
          “Air hangat campur garam menyembuhkan semua virus”
        </h2>
        <div className="mt-4">
          <VerdictBadge verdict="hoaks" />
        </div>
        <div className="mt-5">
          <ConfidenceMeter value={88} verdict="hoaks" />
        </div>
        <ul className="mt-5 space-y-2.5 border-t border-line pt-4">
          {PREVIEW_FINDINGS.map((finding, index) => (
            <li key={finding} className="flex gap-2.5 text-sm leading-relaxed text-ink-2">
              {index === 0 ? (
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-hoaks" aria-hidden="true" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-3" aria-hidden="true" />
              )}
              {finding}
            </li>
          ))}
        </ul>
        <a href={hrefFor('cek', { alat: 'chat' })} className="btn btn-secondary mt-5 w-full text-sm">
          Periksa klaimmu sendiri
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export function HomeView() {
  const [quick, setQuick] = useState('');
  const [quickError, setQuickError] = useState<string | null>(null);

  function handleQuickSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = quick.trim();
    if (!value) {
      setQuickError('Tulis klaim atau tempel tautan terlebih dahulu.');
      return;
    }
    setQuickError(null);
    if (looksLikeUrl(value)) {
      setPendingInput('link', value);
      navigate(hrefFor('cek', { alat: 'link' }));
    } else {
      setPendingInput('chat', value);
      navigate(hrefFor('cek', { alat: 'chat' }));
    }
  }

  return (
    <>
      <section className="pt-10 pb-14 sm:pt-16 sm:pb-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-14">
          <div className="space-y-6">
            <Reveal y={12}>
              <p className="eyebrow">Kelompok 30 · Pengmas Universitas Bhakti Kencana 2026/2027</p>
            </Reveal>
            <h1 className="font-display text-4xl leading-[1.05] font-medium tracking-tight text-ink sm:text-5xl lg:text-6xl">
              <TypewriterText phrases={HERO_PHRASES} staticPhrase="Cek dulu, baru sebar." />
            </h1>
            <Reveal delay={0.5} y={12}>
              <p className="max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg">
                AskaraFakta memeriksa klaim, gambar, dan tautan yang kamu terima. Setiap hasil disertai alasan dan
                rujukan yang bisa kamu buka sendiri.
              </p>
            </Reveal>

            <Reveal delay={0.65} y={12}>
            <form className="max-w-xl space-y-2" onSubmit={handleQuickSubmit} noValidate>
              <label htmlFor="quick-input" className="block text-sm font-medium text-ink">
                Apa yang ingin kamu periksa?
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="quick-input"
                  type="text"
                  value={quick}
                  onChange={(event) => {
                    setQuick(event.target.value);
                    setQuickError(null);
                  }}
                  placeholder="Tulis klaim, atau tempel tautan berita"
                  aria-describedby="quick-help"
                  className="field sm:flex-1"
                />
                <button type="submit" className="btn btn-primary">
                  Periksa
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p id="quick-help" className={`text-xs ${quickError ? 'text-hoaks' : 'text-ink-3'}`}>
                {quickError ?? 'Klaim akan dikirim ke Askara, tautan akan diperiksa sebagai link.'}
              </p>
            </form>
            </Reveal>
          </div>

          <HeroPreviewCard />
        </div>
      </section>

      <TeamSection headingId="judul-anggota" />

      <section className="container-page py-12 sm:py-16" aria-labelledby="judul-alat">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <Reveal className="space-y-3">
            <p className="eyebrow">Alat</p>
            <h2 id="judul-alat" className="font-display text-3xl leading-tight font-medium text-ink">
              Tiga cara memeriksa, satu tujuan
            </h2>
            <p className="text-base leading-relaxed text-ink-2">
              Pilih sesuai bahan yang kamu punya. Tidak perlu akun, dan tidak ada riwayat yang mengendap di server.
            </p>
          </Reveal>

          <ol className="divide-y divide-line border-t border-b border-line">
            {TOOLS.map((tool, index) => (
              <RevealItem key={tool.number} delay={index * 0.08} className="flex flex-col gap-3 py-6 sm:flex-row sm:gap-6">
                <span className="font-display text-3xl leading-none font-medium text-brand-ink sm:w-14">{tool.number}</span>
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-medium text-ink">{tool.title}</h3>
                  <p className="max-w-prose text-sm leading-relaxed text-ink-2 sm:text-base">{tool.description}</p>
                  <a
                    href={tool.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink transition-colors hover:underline"
                  >
                    {tool.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </RevealItem>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16" aria-labelledby="judul-cakupan">
        <Reveal className="max-w-2xl space-y-3">
          <p className="eyebrow">Cakupan</p>
          <h2 id="judul-cakupan" className="font-display text-3xl leading-tight font-medium text-ink">
            Apa yang diperiksa, dan apa yang dihasilkan
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line-strong">
                <th scope="col" className="py-3 pr-6 font-semibold text-ink">
                  Alat
                </th>
                <th scope="col" className="py-3 pr-6 font-semibold text-ink">
                  Yang diperiksa
                </th>
                <th scope="col" className="py-3 font-semibold text-ink">
                  Keluaran
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {SCOPE.map((row) => (
                <tr key={row.tool}>
                  <th scope="row" className="py-4 pr-6 align-top font-semibold text-ink">
                    {row.tool}
                  </th>
                  <td className="py-4 pr-6 align-top leading-relaxed text-ink-2">{row.checks}</td>
                  <td className="py-4 align-top leading-relaxed text-ink-2">{row.output}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      <section className="container-page py-12 sm:py-16">
        <Reveal className="rounded-2xl border border-line bg-surface-2 p-6 sm:p-10">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="space-y-3">
              <h2 className="font-display text-2xl leading-snug font-medium text-ink sm:text-3xl">
                Mulai dari satu klaim yang baru kamu terima.
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-ink-2">
                Tidak perlu akun. Percakapan hanya tersimpan selama tab ini terbuka dan hilang begitu tab ditutup.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
              <a href={hrefFor('cek', { alat: 'chat' })} className="btn btn-primary">
                Mulai cek sekarang
              </a>
              <a href={hrefFor('tentang')} className="btn btn-secondary">
                Cara kerja aplikasi
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="container-page pb-4" aria-labelledby="judul-institusi">
        <Reveal className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Logo className="h-12 w-auto" />
            <div>
              <h2 id="judul-institusi" className="font-sans text-base font-semibold text-ink">
                Universitas Bhakti Kencana
              </h2>
              <p className="text-sm text-ink-2">Kelompok 30 · Pengabdian Masyarakat 2026/2027</p>
            </div>
          </div>
          <a href={hrefFor('tentang')} className="text-sm font-semibold text-brand-ink hover:underline">
            Selengkapnya tentang aplikasi ini
          </a>
        </Reveal>
      </section>
    </>
  );
}
