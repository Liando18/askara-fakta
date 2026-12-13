import { hrefFor } from '../lib/router';

const TOOLS = [
  { label: 'Chatbot AI', href: hrefFor('cek', { alat: 'chat' }) },
  { label: 'Cek gambar', href: hrefFor('cek', { alat: 'gambar' }) },
  { label: 'Cek link', href: hrefFor('cek', { alat: 'link' }) },
];

const REFERENCES = [
  { label: 'TurnBackHoax', href: 'https://turnbackhoax.id/' },
  { label: 'CekFakta', href: 'https://cekfakta.com/' },
  { label: 'Kementerian Komunikasi dan Digital', href: 'https://www.komdigi.go.id/' },
  { label: 'Kementerian Kesehatan RI', href: 'https://www.kemkes.go.id/' },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <img src="/logo-mark.png" alt="" width={44} height={34} className="h-8 w-auto" />
            <span className="font-display text-lg font-semibold text-ink">AskaraFakta</span>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-2">
            Alat bantu untuk memeriksa klaim, gambar, dan tautan sebelum diteruskan ke orang lain.
          </p>
          <p className="text-sm leading-relaxed text-ink-2">
            Universitas Bhakti Kencana
            <br />
            Kelompok 30 · Pengabdian Masyarakat 2026/2027
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="font-sans text-xs font-semibold tracking-wide text-ink-3 uppercase">Alat</h2>
          <ul className="space-y-2">
            {TOOLS.map((tool) => (
              <li key={tool.href}>
                <a href={tool.href} className="text-sm text-ink-2 transition-colors hover:text-brand-ink">
                  {tool.label}
                </a>
              </li>
            ))}
            <li>
              <a href={hrefFor('tentang')} className="text-sm text-ink-2 transition-colors hover:text-brand-ink">
                Tentang aplikasi
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="font-sans text-xs font-semibold tracking-wide text-ink-3 uppercase">Rujukan publik</h2>
          <ul className="space-y-2">
            {REFERENCES.map((reference) => (
              <li key={reference.href}>
                <a
                  href={reference.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-ink-2 transition-colors hover:text-brand-ink"
                >
                  {reference.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-5 text-xs leading-relaxed text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AskaraFakta · Kelompok 30 Pengmas Universitas Bhakti Kencana.</p>
          <p>Hasil analisis bersifat bantuan, bukan pengganti verifikasi dari lembaga resmi.</p>
        </div>
      </div>
    </footer>
  );
}
