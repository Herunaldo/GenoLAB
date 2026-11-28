import { QuizQuestion } from '../types/genetics';

export interface BioHierarchyNode {
  id: string;
  level: string;
  title: string;
  scale: string;
  summary: string;
  keyFacts: string[];
  stemConnection: string;
}

export const BIO_HIERARCHY_NODES: BioHierarchyNode[] = [
  {
    id: 'cell',
    level: 'Tingkat 01',
    title: 'Sel Eukariotik',
    scale: '10 – 100 µm',
    summary:
      'Unit struktural dan fungsional terkecil penyusun tubuh makhluk hidup. Sel menyimpan seluruh instruksi pewarisan sifat di dalam organel pengendali pusat.',
    keyFacts: [
      'Membran sel melindungi isi sel dan mengatur pertukaran zat.',
      'Sitoplasma menjadi tempat berlangsungnya reaksi metabolisme seluler.',
      'Setiap sel somatik manusia membawa salinan lengkap informasi genetik.',
    ],
    stemConnection: 'Science: Dasar organisasi seluler makhluk hidup.',
  },
  {
    id: 'nucleus',
    level: 'Tingkat 02',
    title: 'Nukleus (Inti Sel)',
    scale: '5 – 10 µm',
    summary:
      'Pusat komando genetika di dalam sel eukariotik yang membungkus benang-benang kromatin dan mengatur ekspresi sifat dari generasi ke generasi.',
    keyFacts: [
      'Dilindungi membran ganda berpori untuk keluar-masuknya RNA.',
      'Mengandung kromatin yang memadat menjadi kromosom saat sel membelah.',
      'Menjaga stabilitas materi genetik dari kerusakan kimiawi.',
    ],
    stemConnection: 'Technology: Mikroskopi fluoresensi memetakan posisi inti sel.',
  },
  {
    id: 'chromosome',
    level: 'Tingkat 03',
    title: 'Kromosom (Autosom & Gonosom)',
    scale: '1 – 10 µm',
    summary:
      'Struktur padat hasil pemintalan DNA bersama protein histon. Manusia memiliki 46 kromosom (23 pasang): 22 pasang autosom dan 1 pasang gonosom (XX atau XY).',
    keyFacts: [
      'Sel tubuh bersifat diploid (2n = 46), sedangkan sel gamet bersifat haploid (n = 23).',
      'Kromosom kelamin XX menentukan jenis kelamin perempuan, sedangkan XY laki-laki.',
      'Kariotipe digunakan untuk mendiagnosis kelainan jumlah atau struktur kromosom.',
    ],
    stemConnection: 'Mathematics: Pembelahan meiosis mereduksi jumlah kromosom tepat setengah (2n → n).',
  },
  {
    id: 'dna',
    level: 'Tingkat 04',
    title: 'DNA (Asam Deoksiribonukleat)',
    scale: 'Diameter 2 nm',
    summary:
      'Molekul heliks ganda yang tersusun atas rangkaian nukleotida. Setiap nukleotida terdiri atas gugus fosfat, gula deoksiribosa, dan salah satu basa nitrogen (A, T, G, atau C).',
    keyFacts: [
      'Basa Adenin (A) selalu berpasangan dengan Timin (T) melalui 2 ikatan hidrogen.',
      'Basa Guanin (G) selalu berpasangan dengan Sitosin (C) melalui 3 ikatan hidrogen.',
      'Urutan basa nitrogen menjadi sandi genetik universal makhluk hidup.',
    ],
    stemConnection: 'Technology & Engineering: Mesin sekuensing membaca jutaan pasangan basa per jam.',
  },
  {
    id: 'gene-allele',
    level: 'Tingkat 05',
    title: 'Gen & Alel',
    scale: 'Segmen 1.000+ pasangan basa',
    summary:
      'Gen adalah segmen spesifik pada DNA yang mengkode sifat tertentu (misal warna bunga atau tinggi batang). Variasi bentuk alternatif dari satu gen disebut alel.',
    keyFacts: [
      'Alel dominan (huruf kapital, mis. B) menutupi ekspresi alel resesif (huruf kecil, mis. b).',
      'Kombinasi alel identik (BB / bb) disebut homozigot; berbeda (Bb) disebut heterozigot.',
      'Genotipe adalah susunan alel genetik, sedangkan fenotipe adalah sifat yang tampak.',
    ],
    stemConnection: 'Mathematics: Pasangan alel memprediksi probabilitas sifat keturunan secara eksak.',
  },
];

export interface GermplasmVariety {
  id: string;
  code: string;
  name: string;
  genotype: string;
  phenotype: string;
  heightCm: number;
  yieldTonPerHa: number;
  lodgingRisk: 'Tinggi (Mudah Rebah)' | 'Rendah (Kokoh)';
  description: string;
}

export const RICE_GERMPLASM_BANK: GermplasmVariety[] = [
  {
    id: 'var-a',
    code: 'Galur IR-Tinggi',
    name: 'Padi Lokal Tinggi Berbulir Lebat',
    genotype: 'PPBB',
    phenotype: 'Batang Tinggi · Bulir Lebat',
    heightCm: 145,
    yieldTonPerHa: 6.2,
    lodgingRisk: 'Tinggi (Mudah Rebah)',
    description: 'Memiliki malai lebat (BB), tetapi batangnya terlalu tinggi (PP) sehingga mudah roboh saat angin kencang.',
  },
  {
    id: 'var-b',
    code: 'Galur Pendek-01',
    name: 'Padi Kerdil Tahan Angin',
    genotype: 'ppbb',
    phenotype: 'Batang Pendek · Bulir Jarang',
    heightCm: 88,
    yieldTonPerHa: 4.8,
    lodgingRisk: 'Rendah (Kokoh)',
    description: 'Membawa alel batang pendek kokoh (pp) tahan rebah, namun jumlah bulir per malai masih sedikit (bb).',
  },
  {
    id: 'var-c',
    code: 'Galur Tengah',
    name: 'Padi Tinggi Berbulir Jarang',
    genotype: 'PPbb',
    phenotype: 'Batang Tinggi · Bulir Jarang',
    heightCm: 140,
    yieldTonPerHa: 4.1,
    lodgingRisk: 'Tinggi (Mudah Rebah)',
    description: 'Varietas tradisional yang kurang efisien baik dari segi ketahanan rebah maupun produktivitas bulir.',
  },
];

export const LKPD_STEM_PROMPTS = {
  science:
    'Jelaskan mengapa pada persilangan dihibrid antara dua individu heterozigot (mis. PpBb × PpBb), sifat resesif seperti batang pendek (pp) dapat muncul kembali pada keturunan F2 meskipun tidak tampak pada induk F1!',
  technology:
    'Bagaimana pemanfaatan teknologi laboratorium digital (simulasi Punnett Square dan uji aglutinasi virtual) membantu ahli bioteknologi atau dokter memprediksi risiko pewarisan sifat sebelum uji lapangan?',
  engineering:
    'Dalam proyek pemuliaan tanaman padi unggul, mengapa seorang insinyur pertanian perlu menyilangkan kembali F1 × F1 (atau melakukan uji silang) untuk menggabungkan sifat tahan rebah (pp) dan bulir lebat (BB/Bb)?',
  mathematics:
    'Bandingkan rasio teoritis Punnett Square dengan hasil simulasi acak sampel N = 16 dan N = 1000 di Lab Persilangan! Mengapa sampel N = 1000 lebih mendekati rasio teoritis Hukum Mendel?',
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Materi Genetik',
    difficulty: 'Dasar',
    question:
      'Dalam struktur DNA heliks ganda, jika urutan basa nitrogen pada salah satu rantai adalah A - G - T - C - A, maka urutan basa komplementer pada rantai pasangannya adalah...',
    options: [
      'T - C - A - G - T',
      'U - C - A - G - U',
      'A - G - T - C - A',
      'C - T - G - A - C',
    ],
    correctIndex: 0,
    explanation:
      'Aturan pasangan basa komplementer pada DNA adalah Adenin (A) berpasangan dengan Timin (T) dan Guanin (G) berpasangan dengan Sitosin (C). Oleh karena itu, A-G-T-C-A berpasangan dengan T-C-A-G-T.',
  },
  {
    id: 'q2',
    topic: 'Materi Genetik',
    difficulty: 'Dasar',
    question:
      'Jumlah kromosom pada sel kulit (sel somatik) manusia normal adalah 46 buah. Berapakah jumlah kromosom yang terdapat di dalam sel sperma atau sel ovum manusia?',
    options: [
      '46 kromosom (diploid)',
      '23 kromosom (22 autosom + 1 gonosom)',
      '22 kromosom saja',
      '44 autosom + 2 gonosom',
    ],
    correctIndex: 1,
    explanation:
      'Sel gamet (sperma dan ovum) dibentuk melalui pembelahan meiosis sehingga bersifat haploid (n = 23 kromosom), terdiri atas 22 autosom dan 1 gonosom (X atau Y).',
  },
  {
    id: 'q3',
    topic: 'Monohibrid Mendel',
    difficulty: 'Dasar',
    question:
      'Tanaman kacang ercis berbunga ungu heterozigot (Uu) disilangkan dengan sesamanya (Uu). Jika U dominan penuh terhadap u (putih), persentase keturunan yang berfenotipe bunga putih adalah...',
    options: ['75%', '50%', '25%', '0%'],
    correctIndex: 2,
    explanation:
      'Persilangan Uu × Uu menghasilkan genotipe UU (25%), Uu (50%), dan uu (25%). Hanya genotipe homozigot resesif uu (25%) yang mengekspresikan bunga putih.',
  },
  {
    id: 'q4',
    topic: 'Monohibrid Intermediet',
    difficulty: 'Aplikasi',
    question:
      'Bunga pukul empat (Mirabilis jalapa) berwarna merah muda (Mm) disilangkan dengan bunga putih (mm). Perbandingan fenotipe keturunannya adalah...',
    options: [
      '100% Merah Muda',
      '50% Merah Muda : 50% Putih',
      '75% Merah : 25% Putih',
      '25% Merah : 50% Merah Muda : 25% Putih',
    ],
    correctIndex: 1,
    explanation:
      'Gamet dari Mm adalah M dan m, sedangkan dari mm adalah m. Hasil persilangannya adalah 50% Mm (Merah Muda) dan 50% mm (Putih).',
  },
  {
    id: 'q5',
    topic: 'Dihibrid Mendel',
    difficulty: 'Aplikasi',
    question:
      'Persilangan kacang ercis biji bulat kuning heterozigot (BbKk) dengan sesamanya (BbKk) menghasilkan 320 tanaman F2. Berapakah perkiraan jumlah tanaman berbiji kisut hijau (bbkk)?',
    options: ['180 tanaman', '60 tanaman', '20 tanaman', '40 tanaman'],
    correctIndex: 2,
    explanation:
      'Pada persilangan BbKk × BbKk, rasio fenotipe F2 adalah 9 : 3 : 3 : 1. Peluang kisut hijau (bbkk) adalah 1/16. Maka 1/16 × 320 = 20 tanaman.',
  },
  {
    id: 'q6',
    topic: 'Dihibrid Mendel',
    difficulty: 'Aplikasi',
    question:
      'Individu bergenotipe BbKK akan membentuk macam gamet sebanyak...',
    options: [
      '4 macam gamet (BK, Bk, bK, bk)',
      '2 macam gamet (BK dan bK)',
      '1 macam gamet (BK)',
      '3 macam gamet (BB, bK, KK)',
    ],
    correctIndex: 1,
    explanation:
      'Jumlah macam gamet dirumuskan 2^n dengan n adalah jumlah pasangan alel heterozigot. Pada BbKK terdapat 1 pasangan heterozigot (Bb), sehingga 2^1 = 2 macam gamet: BK dan bK.',
  },
  {
    id: 'q7',
    topic: 'Golongan Darah ABO',
    difficulty: 'Aplikasi',
    question:
      'Seorang ibu bergolongan darah A heterozigot (Iᴬi) menikah dengan ayah bergolongan darah B heterozigot (Iᴮi). Kemungkinan golongan darah anak-anak mereka adalah...',
    options: [
      'Hanya A dan B',
      'A, B, dan AB saja',
      'A, B, AB, dan O dengan peluang masing-masing 25%',
      '50% AB dan 50% O',
    ],
    correctIndex: 2,
    explanation:
      'Iᴬi × Iᴮi menghasilkan 4 kombinasi genotipe: IᴬIᴮ (AB), Iᴬi (A), Iᴮi (B), dan ii (O), masing-masing berpeluang 1/4 atau 25%.',
  },
  {
    id: 'q8',
    topic: 'Uji Aglutinasi Darah',
    difficulty: 'HOTS STEM',
    question:
      'Sampel darah seorang siswa ditetesi serum di laboratorium: menggumpal pada Anti-A, tidak menggumpal pada Anti-B, dan menggumpal pada Anti-D (Rhesus). Golongan darah siswa tersebut adalah...',
    options: ['A Rh+', 'A Rh-', 'B Rh+', 'AB Rh-'],
    correctIndex: 0,
    explanation:
      'Penggumpalan oleh Anti-A menandakan adanya antigen A (golongan A), tidak menggumpal di Anti-B berarti tidak ada antigen B, dan menggumpal di Anti-D menandakan Rhesus positif (Rh+).',
  },
  {
    id: 'q9',
    topic: 'Terpaut Kromosom X',
    difficulty: 'Aplikasi',
    question:
      'Seorang wanita pembawa sifat (carrier) buta warna (XᴮXᵇ) menikah dengan pria bermata normal (XᴮY). Peluang mereka memiliki anak laki-laki yang menderita buta warna dari seluruh kemungkinan anak adalah...',
    options: ['50%', '25%', '12,5%', '0%'],
    correctIndex: 1,
    explanation:
      'Hasil persilangan XᴮXᵇ × XᴮY adalah XᴮXᴮ (Perempuan Normal), XᴮXᵇ (Perempuan Carrier), XᴮY (Laki-laki Normal), dan XᵇY (Laki-laki Buta Warna). Peluang XᵇY dari seluruh anak adalah 1/4 = 25%.',
  },
  {
    id: 'q10',
    topic: 'Terpaut Kromosom X',
    difficulty: 'HOTS STEM',
    question:
      'Mengapa kelainan genetik terpaut kromosom X seperti hemofilia dan buta warna lebih sering dialami oleh laki-laki dibandingkan perempuan?',
    options: [
      'Karena kromosom Y lebih panjang dan membawa banyak gen resesif',
      'Karena laki-laki hanya memiliki satu kromosom X, sehingga satu alel resesif saja sudah langsung terekspresi',
      'Karena ayah selalu mewariskan kromosom X kepada anak laki-lakinya',
      'Karena perempuan tidak dapat memiliki alel resesif pada kromosom X',
    ],
    correctIndex: 1,
    explanation:
      'Laki-laki bergonosom XY (hemizigot pada kromosom X), sehingga tidak memiliki alel dominan penutup pada kromosom X pasangannya. Satu alel resesif (XᵇY atau XʰY) langsung menimbulkan kelainan.',
  },
  {
    id: 'q11',
    topic: 'Pemuliaan Tanaman STEM',
    difficulty: 'HOTS STEM',
    question:
      'Untuk memperoleh varietas padi batang pendek tahan rebah (pp) dan berbulir lebat (B_), seorang pemulia tanaman menyilangkan galur murni tinggi-lebat (PPBB) dengan pendek-jarang (ppbb) hingga diperoleh F1 (PpBb), lalu menyilangkan sesama F1. Berapa persen peluang munculnya bibit unggul target pada F2?',
    options: ['56,25% (9/16)', '18,75% (3/16)', '6,25% (1/16)', '25% (4/16)'],
    correctIndex: 1,
    explanation:
      'Pada persilangan PpBb × PpBb, kombinasi yang memenuhi pp (pendek, 1/4) dan B_ (lebat, 3/4) adalah 1/4 × 3/4 = 3/16 atau 18,75% (ppBB dan ppBb).',
  },
  {
    id: 'q12',
    topic: 'Integrasi STEM & Probabilitas',
    difficulty: 'HOTS STEM',
    question:
      'Dalam eksperimen simulasi digital persilangan Uu × Uu, percobaan dengan 16 sampel menghasilkan 10 Ungu : 6 Putih (62,5% : 37,5%), sedangkan percobaan 1.000 sampel menghasilkan 748 Ungu : 252 Putih (74,8% : 25,2%). Prinsip matematika apa yang menjelaskan hal ini?',
    options: [
      'Hukum dominansi berubah ketika jumlah sampel diperbesar',
      'Hukum Bilangan Besar: semakin banyak percobaan acak, frekuensi empiris semakin mendekati probabilitas teoritis',
      'Alel resesif bermutasi menjadi dominan pada populasi besar',
      'Pembelahan meiosis hanya berlaku pada populasi di atas 500 individu',
    ],
    correctIndex: 1,
    explanation:
      'Sesuai Hukum Bilangan Besar (Law of Large Numbers), variasi acak lebih terasa pada sampel kecil (N=16), sedangkan pada sampel besar (N=1000) proporsi empiris konvergen mendekati rasio teoritis 3 : 1 (75% : 25%).',
  },
];
