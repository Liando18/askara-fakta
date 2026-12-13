# AskaraFakta

Aplikasi web untuk memeriksa klaim, gambar, dan tautan sebelum diteruskan. Karya Kelompok 30 Pengabdian Masyarakat
Universitas Bhakti Kencana 2026/2027.

Berjalan sepenuhnya di peramban. Tanpa login, tanpa database, tanpa backend sendiri: analisis memakai model AI
melalui OpenRouter.

## Menjalankan

```bash
pnpm install
cp .env.example .env   # lalu isi VITE_OPENROUTER_API_KEY
pnpm dev
pnpm build && pnpm preview
pnpm lint
```

## Konfigurasi

| Variabel | Wajib | Isi |
| --- | --- | --- |
| `VITE_OPENROUTER_API_KEY` | ya | API key OpenRouter |
| `VITE_OPENROUTER_MODEL` | tidak | Paksa model tertentu. Kosongkan untuk memakai router gratis otomatis |
| `VITE_SITE_URL` | untuk pratinjau tautan | Alamat publik aplikasi, misalnya `https://askarafakta.id` |

Tanpa `VITE_OPENROUTER_MODEL`, sistem memakai `openrouter/free` (router yang memilih model gratis yang tersedia).
Bila model itu gagal, sistem mencoba model gratis lain dari daftar `/models` OpenRouter secara otomatis. Untuk
gambar, hanya model yang menerima input gambar yang dipakai.

## Data

- Percakapan dengan Askara (asisten AI) disimpan di `sessionStorage` selama tab terbuka, hilang saat tab ditutup.
- Hasil cek gambar dan cek link hanya tampil di halaman, tidak disimpan.
- Hanya pilihan tema yang disimpan di `localStorage`.

## Struktur

| Berkas | Isi |
| --- | --- |
| `src/App.tsx` | Kerangka halaman dan routing berbasis hash (`#/`, `#/cek?alat=chat`, `#/tentang`) |
| `src/components/` | Header, Footer, beranda, ruang pemeriksaan, Askara (chatbot), cek gambar, cek link, kartu hasil |
| `src/services/openrouter.ts` | Pemanggilan OpenRouter, pemilihan model gratis, parsing jawaban JSON |
| `src/services/api.ts` | Prompt tiap fitur, pembaca isi halaman, penyusunan hasil |
| `src/lib/` | Router, penyimpanan sesi, utilitas |
| `src/data/` | Contoh tautan, gambar, dan saran pertanyaan |
| `public/` | Logo, favicon, manifest, dan gambar contoh di `public/samples/` |

## SEO dan pratinjau tautan

`index.html` memuat meta description, Open Graph, Twitter Card, dan JSON-LD (`WebApplication` dan `Organization`).
Gambar pratinjau ada di `public/og-image.jpg` (1200 × 630).

WhatsApp, Telegram, dan Facebook hanya membaca `og:image` dan `og:url` berbentuk URL absolut. Karena itu plugin
`askara-seo` di `vite.config.ts` mengganti alamat relatif menjadi absolut dan membuat `robots.txt` serta
`sitemap.xml` saat `VITE_SITE_URL` diisi. Tanpa variabel itu, build tetap jalan tetapi pratinjau tautan tidak muncul.

Setelah aplikasi tayang, uji pratinjau dengan debugger Open Graph (misalnya `https://www.opengraph.xyz`) dan
minta WhatsApp membaca ulang tautan bila gambar lama masih tersimpan di cache.

## Catatan keamanan

API key dipakai langsung dari peramban, sehingga terlihat oleh siapa pun yang membuka aplikasi dan dapat ditemukan
di dalam bundel JavaScript. Untuk pemakaian publik, kunci ini sebaiknya diganti secara berkala atau dipindahkan ke
proksi server. Berkas `.env` sudah masuk `.gitignore`.

## Aset

`assets-asli/` menyimpan berkas asli beresolusi tinggi (logo dan foto anggota) dan tidak ikut di-build.

| Berkas di `public/` | Isi |
| --- | --- |
| `logo-mark.webp`, `logo-mark.png` | Logo 256 px dengan latar transparan (WebP dipakai bila peramban mendukung) |
| `favicon-32/64.png`, `apple-touch-icon.png`, `icon-192/512.png` | Ikon tab dan manifest |
| `og-image.jpg` | Gambar pratinjau tautan 1200 × 630 |
| `kelompok-30/<nama>-320.*`, `<nama>-640.*` | Foto anggota 4:5 dalam WebP dan JPEG |
| `samples/contoh-*.png`, `*-160.webp`, `*-320.webp` | Gambar contoh uji dan thumbnail-nya |

Foto anggota memakai `<picture>` dengan `srcset` 320 dan 640, `loading="lazy"`, `decoding="async"`, serta
ukuran tetap 4:5 dengan placeholder skeleton, sehingga tidak ada pergeseran tata letak saat gambar dimuat.
Data anggota ada di `src/data/team.ts`.
