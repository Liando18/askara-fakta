export interface SampleImage {
  id: string;
  src: string;
  label: string;
  caption: string;
}

export const SAMPLE_IMAGES: SampleImage[] = [
  {
    id: 'pesan-berantai',
    src: '/samples/contoh-pesan-berantai.png',
    label: 'Pesan berantai',
    caption: 'Tangkapan layar pesan yang meneruskan klaim obat virus.',
  },
  {
    id: 'headline-sensasional',
    src: '/samples/contoh-headline-sensasional.png',
    label: 'Judul sensasional',
    caption: 'Tangkapan layar portal berita dengan judul yang mendesak.',
  },
  {
    id: 'infografis-resmi',
    src: '/samples/contoh-infografis-resmi.png',
    label: 'Infografis resmi',
    caption: 'Infografis imunisasi dari lembaga resmi.',
  },
];

export interface SampleLink {
  url: string;
  label: string;
  note: string;
}

export const SAMPLE_LINKS: SampleLink[] = [
  {
    url: 'https://bit.ly/info-darurat-contoh',
    label: 'Tautan pendek',
    note: 'Pemendek URL yang menyembunyikan alamat tujuan. Contoh ini tidak aktif.',
  },
  {
    url: 'https://kabar-secepatnya.example/breaking/tarik-dana-sekarang',
    label: 'Judul mendesak',
    note: 'Domain tidak dikenal dengan kata kunci sensasional.',
  },
  {
    url: 'https://www.bmkg.go.id/',
    label: 'Lembaga resmi',
    note: 'Domain resmi lembaga pemerintah.',
  },
  {
    url: 'https://blog-sehat-keluarga.example/artikel/manfaat-air-hangat',
    label: 'Blog kesehatan',
    note: 'Domain baru tanpa rekam jejak yang jelas.',
  },
];
