export interface Member {
  name: string;
  role: string;
  idLabel: 'NUPTK' | 'NIM';
  idNumber: string;
  unit: string;
  field?: string;
  /** Awalan berkas foto tanpa ekstensi; varian -320 dan -640 dibuat otomatis. */
  photo: string;
}

export const DOSEN: Member[] = [
  {
    name: 'Nadia Ushfuri Amini, S.I.Kom., M.I.Kom.',
    role: 'Ketua Kelompok',
    idLabel: 'NUPTK',
    idNumber: '3543767668230313',
    unit: 'Dosen S1 Ilmu Komunikasi, Fakultas Sosial',
    field: 'Komunikasi, Edukasi Masyarakat dan Komunikasi Digital',
    photo: '/kelompok-30/nadia',
  },
  {
    name: 'Alfi Fauzia Hakim, S.I.Kom., M.I.Kom.',
    role: 'Anggota Kelompok',
    idLabel: 'NUPTK',
    idNumber: '4451770671230253',
    unit: 'Dosen S1 Ilmu Komunikasi, Fakultas Sosial',
    field: 'Etika dan Budaya Komunikasi',
    photo: '/kelompok-30/alfi',
  },
  {
    name: 'Mufti Fauzi Rahman, S.Pd., M.I.Kom.',
    role: 'Anggota Kelompok',
    idLabel: 'NUPTK',
    idNumber: '0544768669130372',
    unit: 'Dosen S1 Ilmu Komunikasi, Fakultas Sosial',
    field: 'Produksi Konten dan Komunikasi Kreatif',
    photo: '/kelompok-30/mufti',
  },
  {
    name: 'Mamay Maulana Sobandi, MM.',
    role: 'Anggota Kelompok',
    idLabel: 'NUPTK',
    idNumber: '2843750652200032',
    unit: 'Dosen S1 Ilmu Komunikasi, Fakultas Sosial',
    field: 'Literasi Media dan Komunikasi Digital',
    photo: '/kelompok-30/mamay',
  },
  {
    name: 'Aprilian Gevindo, S.Kom., M.Kom.',
    role: 'Anggota Kelompok',
    idLabel: 'NUPTK',
    idNumber: '9750779680130122',
    unit: 'Dosen S1 Informatika Kesehatan, Fakultas Sosial',
    field: 'Cyber Security dan Forensic Data Analysis',
    photo: '/kelompok-30/aprilian',
  },
];

export const MAHASISWA: Member[] = [
  {
    name: 'Najwa Sova Azzahra',
    role: 'Mahasiswa',
    idLabel: 'NIM',
    idNumber: '251FS01013',
    unit: 'Program Studi Ilmu Komunikasi, Fakultas Sosial',
    photo: '/kelompok-30/najwa',
  },
  {
    name: 'Raditya Anugrah Janurahman',
    role: 'Mahasiswa',
    idLabel: 'NIM',
    idNumber: '251FS01012',
    unit: 'Program Studi Ilmu Komunikasi, Fakultas Sosial',
    photo: '/kelompok-30/raditya',
  },
];
