import { ArrowRight, CheckCircle2, Dna, FlaskConical, ClipboardCheck, Sprout } from 'lucide-react';
import { AppView } from '../types/genetics';
import { ResilientImage } from './ResilientImage';

interface HomeViewProps {
  onNavigate: (view: AppView) => void;
  exploredNodesCount: number;
  totalNodesCount: number;
  savedRecordsCount: number;
  missionCompleted: boolean;
  bestQuizScore: number | null;
  sheetsConnected: boolean;
}

const STEM_PILLARS = [
  {
    letter: 'S',
    domain: 'Science',
    title: 'Konsep Materi Genetik',
    desc: 'Memahami struktur sel, kromosom, DNA heliks ganda, alel dominan-resesif, serta Hukum Mendel I dan II.',
  },
  {
    letter: 'T',
    domain: 'Technology',
    title: 'Laboratorium Digital',
    desc: 'Menggunakan simulasi Punnett Square otomatis, sekuens basa DNA interaktif, dan uji aglutinasi serum virtual.',
  },
  {
    letter: 'E',
    domain: 'Engineering',
    title: 'Rekayasa Pemuliaan',
    desc: 'Merancang strategi persilangan dua galur induk padi untuk melahirkan varietas pendek tahan rebah dan berbulir lebat.',
  },
  {
    letter: 'M',
    domain: 'Mathematics',
    title: 'Probabilitas & Rasio',
    desc: 'Menghitung peluang genotipe-fenotipe dan memverifikasi Hukum Bilangan Besar pada sampel 16 hingga 1.000 individu.',
  },
];

export function HomeView({
  onNavigate,
  exploredNodesCount,
  totalNodesCount,
  savedRecordsCount,
  missionCompleted,
  bestQuizScore,
  sheetsConnected,
}: HomeViewProps) {
  return (
    <main className="mx-auto max-w-[1440px] px-6 py-10 lg:px-10 lg:py-12">
      {/* Hero 2-Column Split */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#0B0E17] p-8 lg:col-span-7 lg:p-10">
          <div>
            <p className="text-xs font-medium tracking-wide text-cyan-400">
              IPA Kelas 9 SMP · Kurikulum Merdeka · Pendekatan STEM
            </p>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-slate-100 text-balance sm:text-4xl lg:text-[2.75rem]">
              Laboratorium Virtual Sistem Pewarisan Sifat Berbasis STEM
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300">
              Pelajari bagaimana sifat fisik diturunkan dari DNA hingga generasi F2 melalui
              simulasi persilangan interaktif, uji golongan darah virtual, proyek rekayasa
              pemuliaan tanaman pangan, dan LKPD digital.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('lab')}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-cyan-400 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <span>Mulai Simulasi Persilangan</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('material')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#111827] px-5 py-3 text-sm font-medium text-slate-200 transition-colors duration-150 hover:border-slate-600 hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              >
                <span>Pelajari Materi Genetik</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('database')}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300 transition-colors duration-150 hover:border-emerald-400 hover:text-emerald-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span>{sheetsConnected ? 'Database Sheets Terhubung' : 'Hubungkan Database Sheets'}</span>
              </button>
            </div>
          </div>

          {/* Student Progress Strip inside Hero Bottom */}
          <div className="mt-10 border-t border-[#1E293B] pt-6">
            <p className="text-xs font-medium text-slate-400">
              Progres Belajar Anda pada Perangkat Ini
            </p>
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="font-mono text-xl font-semibold text-slate-100 tabular-nums">
                  {exploredNodesCount}/{totalNodesCount}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">Tingkat Materi DNA</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-slate-100 tabular-nums">
                  {savedRecordsCount}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">Data Lab di LKPD</p>
              </div>
              <div>
                <p
                  className={`font-mono text-xl font-semibold tabular-nums ${
                    missionCompleted ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {missionCompleted ? 'Selesai' : 'Aktif'}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">Misi Pemuliaan STEM</p>
              </div>
              <div>
                <p className="font-mono text-xl font-semibold text-cyan-400 tabular-nums">
                  {bestQuizScore !== null ? `${bestQuizScore}%` : '—'}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">Skor Kuis Evaluasi</p>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Visual Panel */}
        <div className="relative overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0B0E17] lg:col-span-5">
          <ResilientImage
            src="/src/assets/images/hero_biotech_genetics_lab_1795852354962.jpg"
            alt="Meja kerja laboratorium bioteknologi genetika dengan mikroskop, kecambah kacang ercis Pisum sativum, dan model heliks ganda DNA"
            fallbackTitle="Laboratorium Genetika Molekuler & Persilangan"
            className="h-72 w-full object-cover lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07090E] via-[#07090E]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <p className="text-xs font-medium text-cyan-300">
              Organisme Model & Molekuler
            </p>
            <p className="mt-1 text-sm font-medium text-slate-100">
              Pisum sativum · Mirabilis jalapa · Golongan Darah ABO/Rh · Oryza sativa
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column STEM Pillar Strip */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEM_PILLARS.map((pillar) => (
          <div
            key={pillar.letter}
            className="rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6"
          >
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold text-cyan-400 tabular-nums">
                {pillar.letter}
              </span>
              <span className="text-xs font-medium text-slate-400">{pillar.domain}</span>
            </div>
            <h2 className="mt-3 font-display text-base font-semibold text-slate-100">
              {pillar.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{pillar.desc}</p>
          </div>
        ))}
      </section>

      {/* Learning Pathway Modules */}
      <section className="mt-12">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-100">
              Alur Eksplorasi Belajar
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Ikuti keempat tahapan berikut untuk menguasai kompetensi Pewarisan Sifat Kelas 9 SMP.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate('material')}
            className="group flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#111827] p-6 text-left transition-colors duration-150 hover:border-cyan-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-cyan-400">01. Fondasi</span>
                <Dna className="h-5 w-5 text-slate-400 transition-colors group-hover:text-cyan-400" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-100">
                Materi Genetik Interaktif
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Bedah struktur Sel hingga DNA, uji pasangan basa A–T dan G–C, serta pelajari
                ekspresi alel dominan dan resesif.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
              <span>Buka Modul</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('lab')}
            className="group flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#111827] p-6 text-left transition-colors duration-150 hover:border-cyan-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-cyan-400">02. Eksperimen</span>
                <FlaskConical className="h-5 w-5 text-slate-400 transition-colors group-hover:text-cyan-400" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-100">
                Lab Persilangan Virtual
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Simulasikan Monohibrid, Dihibrid 4×4, Golongan Darah ABO/Rh + uji serum,
                Terpaut Kromosom X, dan Pemuliaan Padi.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
              <span>Jalankan Simulasi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('stem-lkpd')}
            className="group flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#111827] p-6 text-left transition-colors duration-150 hover:border-cyan-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-emerald-400">
                  03. Proyek & Jurnal
                </span>
                <Sprout className="h-5 w-5 text-slate-400 transition-colors group-hover:text-emerald-400" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-100">
                Misi STEM & LKPD Digital
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Rekayasa bibit padi unggul lintas generasi dan catat hasil analisis ke dalam
                LKPD yang siap dicetak sebagai PDF.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <span>Kerjakan Proyek</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="group flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#111827] p-6 text-left transition-colors duration-150 hover:border-cyan-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-amber-400">04. Asesmen</span>
                <ClipboardCheck className="h-5 w-5 text-slate-400 transition-colors group-hover:text-amber-400" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-100">
                Kuis Evaluasi Kompetensi
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Uji pemahaman Anda melalui 12 soal bertingkat dari konsep dasar hingga soal
                analisis HOTS lengkap dengan pembahasannya.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
              <span>Mulai Evaluasi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* Scientific Context Section */}
      <section className="mt-10 grid grid-cols-1 gap-6 rounded-2xl border border-[#1E293B] bg-[#0B0E17] p-6 lg:grid-cols-12 lg:items-center lg:p-8">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-[#1E293B]">
            <ResilientImage
              src="/src/assets/images/microscopy_chromosome_cell_1795852354997.jpg"
              alt="Citra mikroskopi fluoresensi kromosom metafase di dalam nukleus sel"
              fallbackTitle="Kromosom Metafase"
              className="h-56 w-full object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-7">
          <p className="text-xs font-medium text-cyan-400">
            Kompetensi Dasar IPA Kelas 9 SMP
          </p>
          <h2 className="mt-2 font-display text-xl font-bold text-slate-100 sm:text-2xl">
            Mengapa Memahami Genetika Penting di Era Bioteknologi Modern?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Dari penentuan golongan darah yang menyelamatkan nyawa saat transfusi, konseling
            kesehatan keluarga terkait sifat terpaut kromosom kelamin, hingga pemuliaan tanaman
            pangan tahan iklim ekstrem—semuanya bertumpu pada hukum pewarisan sifat yang sama.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>Membedakan genotipe, fenotipe, alel dominan, dan resesif</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>Menghitung peluang keturunan dengan Punnett Square</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>Menganalisis pewarisan golongan darah & sifat terpaut X</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>Merancang persilangan pemuliaan tanaman pangan unggul</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
