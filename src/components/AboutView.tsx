import { hrefFor } from '../lib/router';
import { TeamSection } from './TeamSection';
import { Logo } from './Logo';

const STEPS = [
  {
    title: 'Kumpulkan bahan',
    description: 'Tulis klaim, unggah gambar, atau tempel tautan yang kamu terima dari orang lain.',
  },
  {
    title: 'Periksa',
    description:
      'Sistem membaca isi bahan, memeriksa ciri-cirinya, lalu membandingkan dengan rujukan yang tersedia.',
  },
  {
    title: 'Putuskan sendiri',
    description:
      'Hasilnya berupa penjelasan, dasar pemeriksaan, dan tautan rujukan. Kamu yang memutuskan apakah informasi itu layak diteruskan.',
  },
];

const LIMITS = [
  'Hasil analisis adalah alat bantu, bukan pengganti verifikasi dari lembaga resmi.',
  'Putusan "berindikasi hoaks" berarti ditemukan ciri yang meragukan, bukan vonis atas pembuat konten.',
  'Tidak ada riwayat yang disimpan. Percakapan dengan Askara hanya hidup selama tab terbuka dan hilang saat tab ditutup.',
];

export function AboutView() {
  return (
    <div className="container-page py-8 sm:py-12">
      <div className="max-w-2xl space-y-3">
        <p className="eyebrow">Tentang aplikasi</p>
        <h1 className="font-display text-3xl leading-tight font-medium text-ink sm:text-4xl">AskaraFakta</h1>
        <p className="text-base leading-relaxed text-ink-2 sm:text-lg">
          Alat bantu untuk memeriksa informasi sebelum diteruskan. Dibuat sebagai karya Pengabdian Masyarakat
          Kelompok 30 Universitas Bhakti Kencana tahun 2026/2027.
        </p>
      </div>

      <div className="mt-8 border-t border-line">
        <TeamSection
          headingId="tentang-anggota"
          description="AskaraFakta dikerjakan oleh tim dosen dan mahasiswa Universitas Bhakti Kencana."
          contained={false}
        />
      </div>

      <div className="border-t border-line pt-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div className="space-y-10">
          <section className="space-y-3" aria-labelledby="tentang-tujuan">
            <h2 id="tentang-tujuan" className="font-display text-2xl font-medium text-ink">
              Mengapa dibuat
            </h2>
            <p className="max-w-prose text-base leading-relaxed text-ink-2">
              Banyak informasi palsu menyebar karena orang tidak punya waktu untuk memeriksa. AskaraFakta
              memperkecil jarak antara menerima pesan dan memeriksa kebenarannya: satu tempat untuk klaim, gambar,
              dan tautan, dengan penjelasan yang mudah dipahami.
            </p>
          </section>

          <section className="space-y-4" aria-labelledby="tentang-cara">
            <h2 id="tentang-cara" className="font-display text-2xl font-medium text-ink">
              Cara kerja
            </h2>
            <ol className="divide-y divide-line border-t border-b border-line">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-5 py-5">
                  <span className="font-display text-2xl leading-none font-medium text-brand-ink">{index + 1}</span>
                  <div className="space-y-1">
                    <h3 className="font-sans text-base font-semibold text-ink">{step.title}</h3>
                    <p className="max-w-prose text-sm leading-relaxed text-ink-2">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="space-y-3" aria-labelledby="tentang-batasan">
            <h2 id="tentang-batasan" className="font-display text-2xl font-medium text-ink">
              Batasan
            </h2>
            <ul className="space-y-2">
              {LIMITS.map((limit) => (
                <li key={limit} className="flex gap-3 text-sm leading-relaxed text-ink-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-bright" aria-hidden="true" />
                  {limit}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-5 sm:p-6" aria-labelledby="tentang-institusi">
            <div className="flex items-center gap-3">
              <Logo className="h-11 w-auto" />
              <div>
                <h2 id="tentang-institusi" className="font-sans text-base font-semibold text-ink">
                  Universitas Bhakti Kencana
                </h2>
                <p className="text-sm text-ink-2">Kelompok 30 · Pengmas 2026/2027</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-2">
              Program Pengabdian Masyarakat ini berfokus pada literasi digital: membantu warga memeriksa informasi
              yang diterima sebelum menyebarkannya.
            </p>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="tentang-teknis">
            <h2 id="tentang-teknis" className="font-sans text-xs font-semibold tracking-wide text-ink-3 uppercase">
              Catatan teknis
            </h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-ink">Antarmuka</dt>
                <dd className="text-ink-2">React, TypeScript, Vite, dan Tailwind CSS.</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Askara</dt>
                <dd className="text-ink-2">
                  Asisten AI di balik chatbot dan semua fitur deteksi. Askara berjalan di OpenRouter dengan model
                  gratis yang dipilih otomatis.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Penyimpanan</dt>
                <dd className="text-ink-2">
                  Percakapan dengan Askara di penyimpanan sesi tab, pilihan tema di penyimpanan lokal. Tidak ada database
                  dan tidak ada akun.
                </dd>
              </div>
            </dl>
            <a href={hrefFor('cek', { alat: 'chat' })} className="btn btn-primary mt-5 w-full">
              Mulai periksa
            </a>
          </section>
        </aside>
      </div>

    </div>
  );
}
