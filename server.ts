import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type {
  Book,
  CatalogStats,
  LoanFormat,
  LoanRecord,
  ReservationRecord,
} from './src/types/library.ts';

interface LibraryDatabase {
  books: Book[];
  loans: LoanRecord[];
  reservations: ReservationRecord[];
}

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'library-db.json');

function addDaysIso(baseDate: Date, days: number): string {
  const next = new Date(baseDate.getTime());
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

function createSeedDatabase(): LibraryDatabase {
  const now = new Date();
  const fiveDaysAgo = addDaysIso(now, -5);
  const nineDaysLater = addDaysIso(now, 9);
  const twentyDaysAgo = addDaysIso(now, -20);
  const eightDaysAgo = addDaysIso(now, -8);

  const books: Book[] = [
    {
      id: 'arsitektur-tropis-kontemporer',
      title: 'Arsitektur Tropis Kontemporer',
      subtitle: 'Ruang, Cahaya, dan Material Lokal Nusantara',
      author: 'Ir. Baskoro Suryo',
      category: 'Arsitektur',
      year: 2024,
      publisher: 'Pustaka Rupa Nusantara',
      isbn: '978-623-8104-12-9',
      callNumber: '720.959 / SUR / a',
      shelfLocation: 'Rak A-04 · Ruang Desain',
      pages: 312,
      language: 'Bahasa Indonesia',
      totalCopies: 4,
      availableCopies: 3,
      borrowCount: 84,
      featured: true,
      coverImage: '/src/assets/images/cover_arsitektur_tropis_1795678078069.jpg',
      clothColor: '#2B3A35',
      synopsis:
        'Kajian mendalam mengenai bagaimana arsitektur modern berdialog dengan iklim tropis lembap melalui ventilasi silang, teritisan lebar, batu alam, dan kayu jati berkelanjutan.',
      tableOfContents: [
        'Bab 1: Iklim Mikro dan Geometri Bayangan',
        'Bab 2: Kayu Jati, Bambu, dan Batu Andesit dalam Struktur Modern',
        'Bab 3: Pendopo sebagai Ruang Transisi Sosial',
        'Bab 4: Studi Kasus Rumah Tinggal dan Ruang Publik Tropis',
      ],
      excerpt: [
        {
          title: 'Bab 1: Iklim Mikro dan Geometri Bayangan',
          content:
            'Di wilayah khatulistiwa, bangunan tidak pernah sekadar berdiri sebagai objek visual; ia adalah perangkat termal yang mengatur hubungan antara panas matahari, angin muson, dan curah hujan lebat. Para perancang terdahulu memahami bahwa kenyamanan tidak dicapai dengan menutup diri di balik kaca kedap udara, melainkan dengan membuka pori-pori ruang agar udara bergerak tenang melintasi halaman dalam.\n\nMelalui teritisan yang dalam dan bidang dinding berongga, cahaya matahari siang yang menyengat dipantulkan terlebih dahulu oleh permukaan batu kapur atau dedaunan taman sebelum menyentuh ruang kerja. Bayangan menjadi material bangunan yang sama pentingnya dengan beton dan kayu.',
        },
        {
          title: 'Bab 2: Material Lokal dan Penuaan Alami',
          content:
            'Keindahan arsitektur tropis sering kali diukur dari bagaimana permukaannya menua bersama hujan dan lumut. Alih-alih melawan kelembapan dengan lapisan sintetis, pendekatan kontemporer justru merayakan tekstur alami batu andesit, terakota bakar, dan kayu ulin yang membentuk patina seiring waktu.',
        },
      ],
      tags: ['arsitektur', 'tropis', 'desain', 'material', 'berkelanjutan'],
    },
    {
      id: 'jalur-rempah-maritim',
      title: 'Jalur Rempah & Peta Pelayaran',
      subtitle: 'Jejak Niaga Maritim Nusantara Abad XVI–XVIII',
      author: 'Prof. Ratna Wijayanti',
      category: 'Sejarah',
      year: 2023,
      publisher: 'Balai Kajian Sejarah Maritim',
      isbn: '978-623-7491-08-3',
      callNumber: '959.801 / WIJ / j',
      shelfLocation: 'Rak B-12 · Sejarah & Arsip',
      pages: 428,
      language: 'Bahasa Indonesia',
      totalCopies: 3,
      availableCopies: 2,
      borrowCount: 112,
      featured: true,
      coverImage: '/src/assets/images/cover_sejarah_maritim_1795678078325.jpg',
      clothColor: '#1E3A5F',
      synopsis:
        'Rekonstruksi historis jalur pelayaran niaga cengkih, pala, dan lada yang menghubungkan bandar-bandar kepulauan Nusantara dengan pelabuhan Asia Selatan, Timur Tengah, hingga Eropa.',
      tableOfContents: [
        'Bab 1: Angin Muson dan Kalender Pelayaran Tradisional',
        'Bab 2: Bandar Ternate, Tidore, dan Malaka',
        'Bab 3: Kartografi Kuno dan Navigasi Bintang',
        'Bab 4: Diplomasi Dagang di Kepulauan Banda',
      ],
      excerpt: [
        {
          title: 'Bab 1: Angin Muson dan Kalender Pelayaran',
          content:
            'Jauh sebelum kompas magnetik dikenal luas di perairan selatan, para nakhoda Nusantara telah membaca perubahan arah angin muson barat dan muson timur dengan ketelitian tinggi. Perputaran angin setiap enam bulan sekali tidak hanya menentukan jadwal keberangkatan perahu pinisi dan jung Jawa, tetapi juga membentuk ritme pasar musiman di pelabuhan-pelabuhan kosmopolitan.',
        },
      ],
      tags: ['sejarah', 'maritim', 'rempah', 'kartografi', 'nusantara'],
    },
    {
      id: 'epistemologi-nalar-kritis',
      title: 'Epistemologi & Nalar Kritis',
      subtitle: 'Dari Astrolab Klasik hingga Metode Sains Modern',
      author: 'Dr. Hendrawan Kusuma',
      category: 'Filsafat',
      year: 2025,
      publisher: 'Penerbit Akademia Wacana',
      isbn: '978-623-9022-45-7',
      callNumber: '121.09 / KUS / e',
      shelfLocation: 'Rak C-02 · Filsafat Ilmu',
      pages: 276,
      language: 'Bahasa Indonesia',
      totalCopies: 5,
      availableCopies: 4,
      borrowCount: 67,
      featured: true,
      coverImage: '/src/assets/images/cover_filsafat_ilmu_1795678078573.jpg',
      clothColor: '#1B4332',
      synopsis:
        'Pengantar sistematis mengenai bagaimana manusia menguji kebenaran pengetahuan, merumuskan hipotesis ilmiah, dan membedakan argumen rasional dari bias kognitif.',
      tableOfContents: [
        'Bab 1: Apa Artinya Mengetahui Sesuatu?',
        'Bab 2: Empirisme, Rasionalisme, dan Revolusi Pengamatan',
        'Bab 3: Falsifikasi dan Paradigma dalam Sains',
        'Bab 4: Etika Pengetahuan di Era Kecerdasan Komputasional',
      ],
      excerpt: [
        {
          title: 'Bab 1: Apa Artinya Mengetahui Sesuatu?',
          content:
            'Setiap instrumen ilmiah—mulai dari astrolab kuningan hingga teleskop ruang angkasa—lahir dari pertanyaan filosofis yang sederhana: sejauh mana panca indra dan nalar kita dapat dipercaya? Mengetahui bukan sekadar memiliki keyakinan yang kebetulan benar, melainkan mampu menjelaskan dasar pembuktian serta batas-batas keraguan yang menyertainya.',
        },
      ],
      tags: ['filsafat', 'epistemologi', 'sains', 'logika', 'akademik'],
    },
    {
      id: 'senja-di-lereng-merapi',
      title: 'Senja di Lereng Merapi',
      subtitle: 'Kumpulan Prosa, Surat, dan Catatan Lembah',
      author: 'Ayu Larasati',
      category: 'Sastra',
      year: 2024,
      publisher: 'Rumah Aksara Yogyakarta',
      isbn: '978-623-5519-31-0',
      callNumber: '899.221 / LAR / s',
      shelfLocation: 'Rak D-07 · Sastra Kontemporer',
      pages: 224,
      language: 'Bahasa Indonesia',
      totalCopies: 4,
      availableCopies: 4,
      borrowCount: 95,
      featured: true,
      coverImage: '/src/assets/images/cover_sastra_senja_1795678078926.jpg',
      clothColor: '#4A5568',
      synopsis:
        'Dua belas cerita pendek dan prosa liris tentang ingatan keluarga, ladang tembakau berkabut, dan percakapan senja di lereng pegunungan Jawa Tengah.',
      tableOfContents: [
        'Bagian I: Kabut Pagi di Kaliurang',
        'Bagian II: Surat yang Tak Pernah Dikirim',
        'Bagian III: Musim Panen dan Hujan Pertama',
      ],
      excerpt: [
        {
          title: 'Bagian I: Kabut Pagi di Kaliurang',
          content:
            'Setiap pukul lima lewat seperempat, sebelum lonceng sekolah desa berbunyi, kabut tipis selalu turun menyusuri terasering sawah seperti kain tenun yang dibentangkan perlahan. Ibu masih menyalakan tungku kayu di dapur belakang, sementara ayah menatap puncak gunung yang separuh tertutup awan abu-abu keperakan.',
        },
      ],
      tags: ['sastra', 'fiksi', 'prosa', 'cerpen', 'indonesia'],
    },
    {
      id: 'desain-sistem-informasi',
      title: 'Arsitektur Sistem Informasi Publik',
      subtitle: 'Merancang Layanan Digital yang Andal dan Inklusif',
      author: 'Bagus Pratama, M.Kom.',
      category: 'Teknologi',
      year: 2025,
      publisher: 'Informatika Terapan Press',
      isbn: '978-623-6120-88-4',
      callNumber: '004.65 / PRA / a',
      shelfLocation: 'Rak E-03 · Komputasi & Sistem',
      pages: 360,
      language: 'Bahasa Indonesia',
      totalCopies: 3,
      availableCopies: 3,
      borrowCount: 58,
      featured: false,
      coverImage: null,
      clothColor: '#1E3A5F',
      synopsis:
        'Panduan praktis merancang arsitektur aplikasi publik berskala besar dengan fokus pada aksesibilitas, integritas data, dan latensi rendah.',
      tableOfContents: [
        'Bab 1: Prinsip Layanan Publik Berbasis Web',
        'Bab 2: Pemodelan Data dan Konsistensi Transaksi',
        'Bab 3: Aksesibilitas untuk Semua Pengguna',
        'Bab 4: Ketahanan Sistem dan Pemulihan Bencana',
      ],
      excerpt: [
        {
          title: 'Bab 1: Prinsip Layanan Publik Berbasis Web',
          content:
            'Perangkat lunak layanan publik—mulai dari katalog perpustakaan hingga sistem arsip kependudukan—tidak diukur dari kerumitan teknologinya, melainkan dari kejelasan alur bagi pengguna pertama kali. Kecepatan pencarian dan kepastian status transaksi adalah bentuk penghormatan terhadap waktu warga.',
        },
      ],
      tags: ['teknologi', 'sistem informasi', 'web', 'aksesibilitas'],
    },
    {
      id: 'ekologi-hutan-hujan',
      title: 'Ekologi Hutan Hujan Kalimantan',
      subtitle: 'Keanekaragaman Hayati dan Restorasi Lahan Gambut',
      author: 'Dr. Maya Puspita',
      category: 'Sains & Ekologi',
      year: 2023,
      publisher: 'Lembaga Riset Alam Tropika',
      isbn: '978-623-4402-19-5',
      callNumber: '577.34 / PUS / e',
      shelfLocation: 'Rak F-09 · Sains Alam',
      pages: 384,
      language: 'Bahasa Indonesia',
      totalCopies: 3,
      availableCopies: 2,
      borrowCount: 49,
      featured: false,
      coverImage: null,
      clothColor: '#1B4332',
      synopsis:
        'Dokumentasi ilmiah ekosistem dipterokarpa, peran hutan gambut sebagai penyimpan karbon global, serta strategi pemulihan koridor satwa liar.',
      tableOfContents: [
        'Bab 1: Lapisan Kanopi Hutan Dipterokarpa',
        'Bab 2: Hidrologi Rawa Gambut',
        'Bab 3: Jaringan Mikoriza dan Regenerasi Alami',
      ],
      excerpt: [
        {
          title: 'Bab 1: Lapisan Kanopi Hutan Dipterokarpa',
          content:
            'Pada ketinggian lima puluh meter di atas lantai hutan, kanopi pohon meranti membentuk dunia tersendiri yang jarang tersentuh langkah manusia. Di sanalah sebagian besar proses fotosintesis, penyerbukan, dan pertukaran energi berlangsung dalam keseimbangan yang rapuh.',
        },
      ],
      tags: ['ekologi', 'hutan', 'kalimantan', 'konservasi', 'sains'],
    },
    {
      id: 'tipografi-surat-kabar',
      title: 'Sejarah Tipografi & Pers Cetak',
      subtitle: 'Estetika Huruf Timah di Surat Kabar Nusantara',
      author: 'Pramono Adhi',
      category: 'Sejarah',
      year: 2022,
      publisher: 'Arsip Grafika Merdeka',
      isbn: '978-623-3109-04-2',
      callNumber: '686.22 / ADH / s',
      shelfLocation: 'Rak B-15 · Sejarah & Arsip',
      pages: 290,
      language: 'Bahasa Indonesia',
      totalCopies: 2,
      availableCopies: 0,
      borrowCount: 129,
      featured: false,
      coverImage: null,
      clothColor: '#5C3D2E',
      synopsis:
        'Menelusuri perkembangan mesin cetak huruf timah, tata letak kolom surat kabar awal abad ke-20, serta lahirnya penerbitan independen di berbagai kota pelabuhan.',
      tableOfContents: [
        'Bab 1: Bengkel Cetak Pertama di Batavia dan Surabaya',
        'Bab 2: Anatomi Huruf Serif pada Kolom Berita',
        'Bab 3: Selebaran Pergerakan dan Poster Litografi',
      ],
      excerpt: [
        {
          title: 'Bab 1: Bengkel Cetak Pertama',
          content:
            'Sebelum era tata letak digital, setiap huruf yang terbaca di halaman depan surat kabar disusun satu per satu menggunakan batang timah oleh para penata huruf terampil. Keterbatasan jumlah huruf memaksa para editor merangkai kalimat dengan padat dan bernas.',
        },
      ],
      tags: ['tipografi', 'sejarah', 'pers', 'grafika', 'cetak'],
    },
    {
      id: 'surat-dari-banda-neira',
      title: 'Surat-Surat dari Banda Neira',
      subtitle: 'Esai Kebudayaan dan Catatan Pengasingan',
      author: 'Sutan Mahardika',
      category: 'Sastra',
      year: 2021,
      publisher: 'Pustaka Timur',
      isbn: '978-623-2091-77-1',
      callNumber: '899.224 / MAH / s',
      shelfLocation: 'Rak D-02 · Sastra Klasik',
      pages: 198,
      language: 'Bahasa Indonesia',
      totalCopies: 3,
      availableCopies: 3,
      borrowCount: 78,
      featured: false,
      coverImage: null,
      clothColor: '#6B2D3C',
      synopsis:
        'Kumpulan surat dan catatan harian yang merekam dialog intelektual mengenai kemerdekaan, pendidikan rakyat, dan kehidupan masyarakat pulau kecil di Maluku.',
      tableOfContents: [
        'Bagian I: Kapal KPM Menuju Kepulauan Pala',
        'Bagian II: Sekolah Sore di Beranda Rumah',
        'Bagian III: Laut Banda di Musim Timur',
      ],
      excerpt: [
        {
          title: 'Bagian I: Kapal Menuju Kepulauan Pala',
          content:
            'Dari geladak kapal saat fajar menyingsing, kerucut Gunung Api Banda tampak menjulang tenang di atas air laut yang bening kebiruan. Di tempat yang jauh dari hiruk-pikuk kota besar inilah pikiran justru menemukan kejernihan untuk menimbang masa depan sebuah bangsa.',
        },
      ],
      tags: ['sastra', 'esai', 'sejarah', 'banda neira', 'kebudayaan'],
    },
    {
      id: 'kota-berjalan-kaki',
      title: 'Kota yang Ramah Pejalan Kaki',
      subtitle: 'Tata Ruang Publik, Trotoar, dan Transportasi Terpadu',
      author: 'Nadia Kartika, M.Urb.',
      category: 'Arsitektur',
      year: 2024,
      publisher: 'Urbanitas Indonesia',
      isbn: '978-623-8821-50-6',
      callNumber: '711.4 / KAR / k',
      shelfLocation: 'Rak A-08 · Tata Kota',
      pages: 264,
      language: 'Bahasa Indonesia',
      totalCopies: 4,
      availableCopies: 3,
      borrowCount: 64,
      featured: false,
      coverImage: null,
      clothColor: '#334155',
      synopsis:
        'Analisis tata kota modern yang mengembalikan jalan raya sebagai ruang interaksi warga melalui jalur pedestrian teduh, transit massal, dan taman saku kota.',
      tableOfContents: [
        'Bab 1: Skala Manusia dalam Perencanaan Kota',
        'Bab 2: Pohon Peneduh dan Mikro-Iklim Trotoar',
        'Bab 3: Integrasi Stasiun dan Kawasan Campuran',
      ],
      excerpt: [
        {
          title: 'Bab 1: Skala Manusia dalam Perencanaan Kota',
          content:
            'Kota yang sehat dapat dikenali dari betapa nyamannya anak-anak dan lansia berjalan kaki menuju taman atau perpustakaan lingkungan. Ketika ruang jalan dirancang untuk kecepatan lima kilometer per jam—bukan enam puluh—kehidupan ekonomi dan sosial warga tumbuh secara alami.',
        },
      ],
      tags: ['kota', 'tata ruang', 'arsitektur', 'pedestrian', 'publik'],
    },
    {
      id: 'algoritma-dan-etika',
      title: 'Algoritma, Privasi & Tata Kelola Data',
      subtitle: 'Keadilan Komputasional di Era Kecerdasan Buatan',
      author: 'Dr. Raka Mahendra',
      category: 'Teknologi',
      year: 2025,
      publisher: 'Cakrawala Digital Press',
      isbn: '978-623-9401-63-2',
      callNumber: '174.9004 / MAH / a',
      shelfLocation: 'Rak E-11 · Etika Teknologi',
      pages: 304,
      language: 'Bahasa Indonesia',
      totalCopies: 3,
      availableCopies: 2,
      borrowCount: 73,
      featured: false,
      coverImage: null,
      clothColor: '#27272A',
      synopsis:
        'Mengulas transparansi sistem otomatis, perlindungan privasi warga, serta kerangka hukum dan etika dalam pengelolaan data publik.',
      tableOfContents: [
        'Bab 1: Kotak Hitam Keputusan Otomatis',
        'Bab 2: Bias Data Historis dan Audit Algoritmik',
        'Bab 3: Kedaulatan Data dan Persetujuan Pengguna',
      ],
      excerpt: [
        {
          title: 'Bab 1: Kotak Hitam Keputusan Otomatis',
          content:
            'Ketika keputusan mengenai akses kredit, seleksi kerja, atau prioritas layanan kesehatan diserahkan kepada model statistik, masyarakat berhak menuntut penjelasan yang dapat dipahami manusia. Transparansi bukan sekadar membuka kode program, melainkan membuka logika pertanggungjawaban.',
        },
      ],
      tags: ['algoritma', 'privasi', 'etika', 'data', 'teknologi'],
    },
    {
      id: 'etika-lingkungan-nusantara',
      title: 'Kearifan Agraris & Etika Lingkungan',
      subtitle: 'Sistem Subak, Sasi, dan Pengelolaan Alam Komunal',
      author: 'Dr. Dewi Lestariani',
      category: 'Filsafat',
      year: 2023,
      publisher: 'Pustaka Ekosofi',
      isbn: '978-623-7112-29-8',
      callNumber: '179.1 / LES / k',
      shelfLocation: 'Rak C-08 · Filsafat & Budaya',
      pages: 248,
      language: 'Bahasa Indonesia',
      totalCopies: 3,
      availableCopies: 3,
      borrowCount: 51,
      featured: false,
      coverImage: null,
      clothColor: '#3F5E45',
      synopsis:
        'Kajian filosofis atas tradisi pengelolaan air dan hutan berbasis komunitas di Bali, Maluku, dan Jawa sebagai model keberlanjutan ekologis masa depan.',
      tableOfContents: [
        'Bab 1: Alam sebagai Subjek Moral',
        'Bab 2: Subak dan Demokrasi Air Irigasi',
        'Bab 3: Tradisi Sasi di Kepulauan Maluku',
      ],
      excerpt: [
        {
          title: 'Bab 1: Alam sebagai Subjek Moral',
          content:
            'Berbeda dari pandangan mekanistik yang memisahkan manusia dari lingkungannya, etika agraris Nusantara menempatkan sawah, mata air, dan hutan larangan dalam satu jaringan relasi timbal balik. Mengambil secukupnya bukan sekadar aturan adat, melainkan cara memastikan generasi berikutnya tetap dapat hidup layak.',
        },
      ],
      tags: ['filsafat', 'lingkungan', 'subak', 'budaya', 'ekologi'],
    },
    {
      id: 'oseanografi-laut-dalam',
      title: 'Oseanografi Laut Dalam Timur',
      subtitle: 'Palung Laut, Arus Lintas Indonesia, dan Terumbu Karang',
      author: 'Prof. Arman Syahputra',
      category: 'Sains & Ekologi',
      year: 2024,
      publisher: 'Institut Kelautan Nusantara',
      isbn: '978-623-8310-91-4',
      callNumber: '551.46 / SYA / o',
      shelfLocation: 'Rak F-14 · Sains Kelautan',
      pages: 342,
      language: 'Bahasa Indonesia',
      totalCopies: 2,
      availableCopies: 2,
      borrowCount: 42,
      featured: false,
      coverImage: null,
      clothColor: '#164E63',
      synopsis:
        'Pembahasan menyeluruh mengenai dinamika Arus Lintas Indonesia (Arlindo), ekosistem laut dalam Banda dan Sulawesi, serta peran terumbu karang Segitiga Terumbu.',
      tableOfContents: [
        'Bab 1: Dinamika Arus Lintas Pasifik–Hindia',
        'Bab 2: Ekosistem Palung Laut Dalam',
        'Bab 3: Konservasi Segitiga Terumbu Karang',
      ],
      excerpt: [
        {
          title: 'Bab 1: Dinamika Arus Lintas',
          content:
            'Perairan timur Indonesia merupakan satu-satunya jalur perairan tropis yang menghubungkan Samudra Pasifik dengan Samudra Hindia. Jutaan meter kubik air hangat bergerak setiap detik melalui selat-selat sempit, memengaruhi pola curah hujan dan produktivitas perikanan di seluruh kawasan.',
        },
      ],
      tags: ['oseanografi', 'laut', 'sains', 'terumbu karang', 'geografi'],
    },
  ];

  const loans: LoanRecord[] = [
    {
      id: 'loan-seed-1',
      loanCode: 'PNJ-2026-4108',
      bookId: 'jalur-rempah-maritim',
      bookTitle: 'Jalur Rempah & Peta Pelayaran',
      bookAuthor: 'Prof. Ratna Wijayanti',
      bookCategory: 'Sejarah',
      bookCallNumber: '959.801 / WIJ / j',
      coverImage: '/src/assets/images/cover_sejarah_maritim_1795678078325.jpg',
      clothColor: '#1E3A5F',
      borrowerName: 'Nadia Pramesti',
      borrowerEmail: 'nadia.pramesti@contoh.id',
      memberId: 'PN-2026-0842',
      format: 'digital',
      durationDays: 14,
      borrowedAt: fiveDaysAgo,
      dueDate: nineDaysLater,
      returnedAt: null,
      extended: false,
      status: 'aktif',
    },
    {
      id: 'loan-seed-2',
      loanCode: 'PNJ-2026-3892',
      bookId: 'arsitektur-tropis-kontemporer',
      bookTitle: 'Arsitektur Tropis Kontemporer',
      bookAuthor: 'Ir. Baskoro Suryo',
      bookCategory: 'Arsitektur',
      bookCallNumber: '720.959 / SUR / a',
      coverImage: '/src/assets/images/cover_arsitektur_tropis_1795678078069.jpg',
      clothColor: '#2B3A35',
      borrowerName: 'Nadia Pramesti',
      borrowerEmail: 'nadia.pramesti@contoh.id',
      memberId: 'PN-2026-0842',
      format: 'digital',
      durationDays: 14,
      borrowedAt: twentyDaysAgo,
      dueDate: addDaysIso(new Date(twentyDaysAgo), 14),
      returnedAt: eightDaysAgo,
      extended: false,
      status: 'dikembalikan',
    },
  ];

  const reservations: ReservationRecord[] = [];

  return { books, loans, reservations };
}

function loadDatabase(): LibraryDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as LibraryDatabase;
    if (!Array.isArray(parsed.books) || !Array.isArray(parsed.loans)) {
      throw new Error('Invalid DB structure');
    }
    if (!Array.isArray(parsed.reservations)) {
      parsed.reservations = [];
    }
    return parsed;
  } catch {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

function saveDatabase(db: LibraryDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function computeStats(db: LibraryDatabase): CatalogStats {
  const totalTitles = db.books.length;
  const totalCopies = db.books.reduce((acc, b) => acc + b.totalCopies, 0);
  const availableCopies = db.books.reduce((acc, b) => acc + b.availableCopies, 0);
  const activeLoansCount = db.loans.filter((l) => l.status === 'aktif').length;
  const reservationsCount = db.reservations.length;
  return {
    totalTitles,
    totalCopies,
    availableCopies,
    activeLoansCount,
    reservationsCount,
  };
}

function generateCode(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${num}`;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Get catalog books + stats (supports search, category, availableOnly, sort)
  app.get('/api/books', (req, res) => {
    const db = loadDatabase();
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'Semua';
    const availableOnly = req.query.availableOnly === 'true';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'relevansi';

    let results = [...db.books];

    if (category && category !== 'Semua') {
      results = results.filter((b) => b.category === category);
    }

    if (availableOnly) {
      results = results.filter((b) => b.availableCopies > 0);
    }

    if (q) {
      results = results.filter((b) => {
        const haystack = [
          b.title,
          b.subtitle,
          b.author,
          b.category,
          b.isbn,
          b.callNumber,
          b.publisher,
          b.synopsis,
          ...b.tags,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    if (sort === 'terbaru') {
      results.sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, 'id'));
    } else if (sort === 'judul') {
      results.sort((a, b) => a.title.localeCompare(b.title, 'id'));
    } else if (sort === 'populer') {
      results.sort((a, b) => b.borrowCount - a.borrowCount);
    } else {
      // Relevansi: featured first, then borrowCount
      results.sort((a, b) => Number(b.featured) - Number(a.featured) || b.borrowCount - a.borrowCount);
    }

    res.json({
      books: results,
      stats: computeStats(db),
    });
  });

  // Get all loans & reservations
  app.get('/api/loans', (_req, res) => {
    const db = loadDatabase();
    res.json({
      loans: db.loans,
      reservations: db.reservations,
      stats: computeStats(db),
    });
  });

  // Create batch online loan
  app.post('/api/loans', (req, res) => {
    const db = loadDatabase();
    const body = req.body as {
      borrowerName?: string;
      borrowerEmail?: string;
      memberId?: string;
      items?: Array<{
        bookId: string;
        durationDays?: number;
        format?: LoanFormat;
      }>;
    };

    const borrowerName = (body.borrowerName ?? '').trim();
    const borrowerEmail = (body.borrowerEmail ?? '').trim();
    const memberId = (body.memberId ?? '').trim() || `PN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const items = Array.isArray(body.items) ? body.items : [];

    if (!borrowerName || borrowerName.length < 2) {
      res.status(400).json({ error: 'Nama lengkap peminjam wajib diisi (minimal 2 karakter).' });
      return;
    }
    if (!borrowerEmail || !borrowerEmail.includes('@')) {
      res.status(400).json({ error: 'Alamat email anggota yang valid wajib diisi.' });
      return;
    }
    if (items.length === 0) {
      res.status(400).json({ error: 'Pilih minimal satu buku untuk dipinjam.' });
      return;
    }
    if (items.length > 5) {
      res.status(400).json({ error: 'Maksimal peminjaman dalam satu transaksi adalah 5 buku.' });
      return;
    }

    const activeLoansCount = db.loans.filter((l) => l.status === 'aktif').length;
    if (activeLoansCount + items.length > 8) {
      res.status(400).json({
        error: `Batas maksimal pinjaman aktif adalah 8 buku. Saat ini Anda memiliki ${activeLoansCount} pinjaman aktif.`,
      });
      return;
    }

    // Validate availability for all requested books first (atomic check)
    const seenBookIds = new Set<string>();
    for (const item of items) {
      if (seenBookIds.has(item.bookId)) {
        res.status(400).json({ error: 'Tidak dapat meminjam judul yang sama dua kali dalam satu transaksi.' });
        return;
      }
      seenBookIds.add(item.bookId);

      const book = db.books.find((b) => b.id === item.bookId);
      if (!book) {
        res.status(404).json({ error: `Buku dengan ID ${item.bookId} tidak ditemukan.` });
        return;
      }
      if (book.availableCopies <= 0) {
        res.status(409).json({
          error: `Maaf, stok buku "${book.title}" sedang habis dipinjam. Silakan ajukan antrean reservasi.`,
        });
        return;
      }
      const alreadyActive = db.loans.some(
        (l) => l.bookId === item.bookId && l.status === 'aktif',
      );
      if (alreadyActive) {
        res.status(409).json({
          error: `Buku "${book.title}" sudah sedang Anda pinjam saat ini.`,
        });
        return;
      }
    }

    const now = new Date();
    const createdLoans: LoanRecord[] = [];

    for (const item of items) {
      const book = db.books.find((b) => b.id === item.bookId)!;
      const validDurations = [7, 14, 21];
      const durationDays = validDurations.includes(Number(item.durationDays))
        ? Number(item.durationDays)
        : 14;
      const format: LoanFormat = item.format === 'fisik' ? 'fisik' : 'digital';

      book.availableCopies = Math.max(0, book.availableCopies - 1);
      book.borrowCount += 1;

      const loan: LoanRecord = {
        id: `loan-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        loanCode: generateCode('PNJ'),
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
        bookCategory: book.category,
        bookCallNumber: book.callNumber,
        coverImage: book.coverImage,
        clothColor: book.clothColor,
        borrowerName,
        borrowerEmail,
        memberId,
        format,
        durationDays,
        borrowedAt: now.toISOString(),
        dueDate: addDaysIso(now, durationDays),
        returnedAt: null,
        extended: false,
        status: 'aktif',
      };

      db.loans.unshift(loan);
      createdLoans.push(loan);
    }

    saveDatabase(db);
    res.status(201).json({
      createdLoans,
      books: db.books,
      loans: db.loans,
      stats: computeStats(db),
    });
  });

  // Return a borrowed book
  app.post('/api/loans/:id/return', (req, res) => {
    const db = loadDatabase();
    const loan = db.loans.find((l) => l.id === req.params.id);
    if (!loan) {
      res.status(404).json({ error: 'Catatan peminjaman tidak ditemukan.' });
      return;
    }
    if (loan.status === 'dikembalikan') {
      res.status(400).json({ error: 'Buku ini sudah dikembalikan sebelumnya.' });
      return;
    }

    loan.status = 'dikembalikan';
    loan.returnedAt = new Date().toISOString();

    const book = db.books.find((b) => b.id === loan.bookId);
    if (book && book.availableCopies < book.totalCopies) {
      book.availableCopies += 1;
    }

    saveDatabase(db);
    res.json({
      loan,
      books: db.books,
      loans: db.loans,
      stats: computeStats(db),
    });
  });

  // Extend loan duration by 7 days (once per loan)
  app.post('/api/loans/:id/extend', (req, res) => {
    const db = loadDatabase();
    const loan = db.loans.find((l) => l.id === req.params.id);
    if (!loan) {
      res.status(404).json({ error: 'Catatan peminjaman tidak ditemukan.' });
      return;
    }
    if (loan.status !== 'aktif') {
      res.status(400).json({ error: 'Hanya pinjaman aktif yang dapat diperpanjang.' });
      return;
    }
    if (loan.extended) {
      res.status(400).json({ error: 'Pinjaman ini sudah pernah diperpanjang 1 kali.' });
      return;
    }

    const currentDue = new Date(loan.dueDate);
    loan.dueDate = addDaysIso(currentDue, 7);
    loan.durationDays += 7;
    loan.extended = true;

    saveDatabase(db);
    res.json({
      loan,
      books: db.books,
      loans: db.loans,
      stats: computeStats(db),
    });
  });

  // Create reservation for out-of-stock book
  app.post('/api/reservations', (req, res) => {
    const db = loadDatabase();
    const body = req.body as {
      bookId?: string;
      borrowerName?: string;
      borrowerEmail?: string;
      memberId?: string;
    };

    const book = db.books.find((b) => b.id === body.bookId);
    if (!book) {
      res.status(404).json({ error: 'Buku tidak ditemukan.' });
      return;
    }
    if (book.availableCopies > 0) {
      res.status(400).json({ error: 'Buku masih tersedia. Anda dapat meminjamnya langsung.' });
      return;
    }

    const existing = db.reservations.find((r) => r.bookId === book.id);
    if (existing) {
      res.status(409).json({ error: 'Anda sudah masuk dalam daftar antrean buku ini.' });
      return;
    }

    const borrowerName = (body.borrowerName ?? '').trim() || 'Anggota Pustaka';
    const borrowerEmail = (body.borrowerEmail ?? '').trim() || 'anggota@pustaka.id';
    const memberId = (body.memberId ?? '').trim() || 'PN-2026-0842';

    const queuePosition =
      db.reservations.filter((r) => r.bookId === book.id).length + 1;

    const reservation: ReservationRecord = {
      id: `res-${Date.now()}`,
      reservationCode: generateCode('ANT'),
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      bookCallNumber: book.callNumber,
      borrowerName,
      borrowerEmail,
      memberId,
      createdAt: new Date().toISOString(),
      queuePosition,
    };

    db.reservations.unshift(reservation);
    saveDatabase(db);

    res.status(201).json({
      reservation,
      reservations: db.reservations,
      stats: computeStats(db),
    });
  });

  // Cancel reservation
  app.delete('/api/reservations/:id', (req, res) => {
    const db = loadDatabase();
    const index = db.reservations.findIndex((r) => r.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Antrean reservasi tidak ditemukan.' });
      return;
    }
    db.reservations.splice(index, 1);
    saveDatabase(db);
    res.json({
      reservations: db.reservations,
      stats: computeStats(db),
    });
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pustaka Nusantara server running on http://localhost:${PORT}`);
  });
}

startServer();
