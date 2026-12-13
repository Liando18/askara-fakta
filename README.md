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

Tanpa `VITE_OPENROUTER_MODEL`, sistem memakai `openrouter/free` (router yang memilih model gratis yang tersedia).
Bila model itu gagal, sistem mencoba model gratis lain dari daftar `/models` OpenRouter secara otomatis. Untuk
gambar, hanya model yang menerima input gambar yang dipakai.

## Data

- Percakapan chatbot disimpan di `sessionStorage` selama tab terbuka, hilang saat tab ditutup.
- Hasil cek gambar dan cek link hanya tampil di halaman, tidak disimpan.
- Hanya pilihan tema yang disimpan di `localStorage`.

## Struktur

| Berkas | Isi |
| --- | --- |
| `src/App.tsx` | Kerangka halaman dan routing berbasis hash (`#/`, `#/cek?alat=chat`, `#/tentang`) |
| `src/components/` | Header, Footer, beranda, ruang pemeriksaan, chatbot, cek gambar, cek link, kartu hasil |
| `src/services/openrouter.ts` | Pemanggilan OpenRouter, pemilihan model gratis, parsing jawaban JSON |
| `src/services/api.ts` | Prompt tiap fitur, pembaca isi halaman, penyusunan hasil |
| `src/lib/` | Router, penyimpanan sesi, utilitas |
| `src/data/` | Contoh tautan, gambar, dan saran pertanyaan |
| `public/` | Logo, favicon, manifest, dan gambar contoh di `public/samples/` |

## Catatan keamanan

API key dipakai langsung dari peramban, sehingga terlihat oleh siapa pun yang membuka aplikasi dan dapat ditemukan
di dalam bundel JavaScript. Untuk pemakaian publik, kunci ini sebaiknya diganti secara berkala atau dipindahkan ke
proksi server. Berkas `.env` sudah masuk `.gitignore`.

## Aset

`public/logo-askara-fakta.png` adalah berkas logo asli. `public/logo-mark.png`, `favicon-32.png`, `favicon-64.png`,
`apple-touch-icon.png`, `icon-192.png`, dan `icon-512.png` dihasilkan dari logo itu dengan latar transparan.
