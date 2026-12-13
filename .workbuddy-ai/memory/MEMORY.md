# Catatan proyek AskaraFakta

- Frontend saja (React + TypeScript + Vite + Tailwind v4). Tanpa login, tanpa backend, tanpa database, tanpa riwayat.
- Analisis memakai OpenRouter langsung dari peramban: `VITE_OPENROUTER_API_KEY` di `.env` (gitignored), model gratis
  otomatis (`openrouter/free` + fallback daftar model gratis). `VITE_OPENROUTER_MODEL` untuk memaksa model.
- Data: percakapan chatbot di `sessionStorage`, tema di `localStorage`, hasil gambar dan link tidak disimpan.
- Identitas: Universitas Bhakti Kencana, Kelompok 30 Pengmas 2026/2027. Logo `public/logo-mark.png` (transparan) dan
  favicon turunannya; sumber asli `public/logo-askara-fakta.png`.
- Penamaan: **AskaraFakta** = nama aplikasi, **Askara** = nama AI (chatbot dan semua fitur deteksi).
- Arah visual: editorial hangat. Aksen oranye `#C2410C`, latar `#FAF8F5`, teks `#17140F`, Newsreader + Plus Jakarta Sans.
  Putusan: fakta hijau, perlu dicek amber, hoaks merah. Jangan pakai aksen ungu/gradient blob.
- Verifikasi sebelum selesai: `pnpm exec tsc -b`, `pnpm lint`, `pnpm build`, lalu uji alur di 1440px dan 390px.
