import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { BIO_HIERARCHY_NODES } from '../data/learningContent';
import { AppView } from '../types/genetics';

interface GeneticMaterialViewProps {
  exploredNodes: string[];
  onExploreNode: (nodeId: string) => void;
  onNavigate: (view: AppView) => void;
}

type BaseType = 'A' | 'T' | 'G' | 'C';

const COMPLEMENT: Record<BaseType, BaseType> = {
  A: 'T',
  T: 'A',
  G: 'C',
  C: 'G',
};

const BASE_INFO: Record<BaseType, { name: string; group: string; bonds: number; color: string }> = {
  A: { name: 'Adenin', group: 'Purin', bonds: 2, color: 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10' },
  T: { name: 'Timin', group: 'Pirimidin', bonds: 2, color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10' },
  G: { name: 'Guanin', group: 'Purin', bonds: 3, color: 'text-amber-400 border-amber-500/40 bg-amber-500/10' },
  C: { name: 'Sitosin', group: 'Pirimidin', bonds: 3, color: 'text-rose-400 border-rose-500/40 bg-rose-500/10' },
};

const INITIAL_TEMPLATE: BaseType[] = ['A', 'T', 'G', 'C', 'A', 'G', 'T', 'C'];

export function GeneticMaterialView({
  exploredNodes,
  onExploreNode,
  onNavigate,
}: GeneticMaterialViewProps) {
  const [activeNodeId, setActiveNodeId] = useState<string>('cell');
  const [dnaStrand, setDnaStrand] = useState<BaseType[]>(INITIAL_TEMPLATE);
  const [practiceMode, setPracticeMode] = useState<boolean>(false);
  const [userGuesses, setUserGuesses] = useState<(BaseType | null)[]>(
    Array(INITIAL_TEMPLATE.length).fill(null)
  );

  // Allele explorer state
  const [maternalAllele, setMaternalAllele] = useState<'B' | 'b'>('B');
  const [paternalAllele, setPaternalAllele] = useState<'B' | 'b'>('b');

  const activeNode =
    BIO_HIERARCHY_NODES.find((n) => n.id === activeNodeId) ?? BIO_HIERARCHY_NODES[0];

  const handleSelectNode = (id: string) => {
    setActiveNodeId(id);
    onExploreNode(id);
  };

  const cycleStrandBase = (index: number) => {
    const order: BaseType[] = ['A', 'T', 'G', 'C'];
    setDnaStrand((prev) => {
      const next = [...prev];
      const currentIdx = order.indexOf(next[index]);
      next[index] = order[(currentIdx + 1) % order.length];
      return next;
    });
    if (practiceMode) {
      setUserGuesses((prev) => {
        const next = [...prev];
        next[index] = null;
        return next;
      });
    }
  };

  const cycleUserGuess = (index: number) => {
    const order: BaseType[] = ['A', 'T', 'G', 'C'];
    setUserGuesses((prev) => {
      const next = [...prev];
      const current = next[index];
      if (current === null) {
        next[index] = 'A';
      } else {
        const idx = order.indexOf(current);
        next[index] = order[(idx + 1) % order.length];
      }
      return next;
    });
  };

  const correctPairCount = dnaStrand.reduce((acc, base, i) => {
    if (!practiceMode) return acc + 1;
    return userGuesses[i] === COMPLEMENT[base] ? acc + 1 : acc;
  }, 0);

  const genotypePair =
    maternalAllele === paternalAllele
      ? `${maternalAllele}${paternalAllele}`
      : 'Bb';
  const genotypeStatus =
    genotypePair === 'BB'
      ? {
          title: 'Homozigot Dominan',
          phenotype: 'Biji Bulat (Ekspresi Protein Pati SBE1 Aktif Penuh)',
          toneClass: 'text-emerald-400',
          summary:
            'Kedua kromosom homolog membawa alel dominan B. Sel memproduksi enzim pembentuk biji bulat secara optimal.',
        }
      : genotypePair === 'Bb'
      ? {
          title: 'Heterozigot',
          phenotype: 'Biji Bulat (Alel B Menutupi Alel b)',
          toneClass: 'text-amber-400',
          summary:
            'Satu kromosom membawa alel B dan pasangannya membawa alel b. Satu salinan alel B sudah cukup menghasilkan fenotipe biji bulat.',
        }
      : {
          title: 'Homozigot Resesif',
          phenotype: 'Biji Kisut (Tidak Ada Alel Dominan B)',
          toneClass: 'text-rose-400',
          summary:
            'Kedua kromosom membawa alel resesif b. Sifat resesif baru muncul secara fisik ketika hadir berpasangan (bb).',
        };

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-8 lg:px-10 lg:py-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#1E293B] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Modul 01 · Struktur & Fungsi Materi Genetik
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
            Dari Sel Hingga Kode DNA & Alel
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Klik setiap tingkatan organisasi sel untuk menelusuri lokasi materi genetik, lalu
            uji pasangan basa DNA dan pasangan alel pada kromosom homolog.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300">
          <span className="font-mono tabular-nums">
            Terjelajahi: {exploredNodes.length}/{BIO_HIERARCHY_NODES.length} tingkat
          </span>
          <button
            type="button"
            onClick={() => onNavigate('lab')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400 whitespace-nowrap"
          >
            <span>Lanjut ke Lab Persilangan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Section 1: Interactive Biological Scale Explorer */}
      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Scale Selector & SVG Diagram */}
        <div className="rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              1. Peta Hierarki Materi Genetik
            </h2>
            <span className="font-mono text-xs text-slate-400">
              Skala Aktif: {activeNode.scale}
            </span>
          </div>

          {/* Interactive SVG Concentric Hierarchy */}
          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
            <div className="w-full max-w-[300px] shrink-0">
              <svg
                viewBox="0 0 280 280"
                className="h-auto w-full"
                role="img"
                aria-label="Diagram interaktif sel, nukleus, kromosom, DNA, dan gen"
              >
                {/* Cell Outer */}
                <circle
                  cx="140"
                  cy="140"
                  r="128"
                  onClick={() => handleSelectNode('cell')}
                  className={`cursor-pointer transition-colors duration-150 ${
                    activeNodeId === 'cell'
                      ? 'fill-cyan-500/15 stroke-cyan-400 stroke-2'
                      : 'fill-[#111827] stroke-[#334155] stroke-1 hover:stroke-cyan-500/60'
                  }`}
                />
                <text
                  x="140"
                  y="28"
                  textAnchor="middle"
                  className="pointer-events-none fill-slate-400 text-[10px] font-medium"
                >
                  Sel Eukariotik
                </text>

                {/* Nucleus */}
                <circle
                  cx="140"
                  cy="146"
                  r="86"
                  onClick={() => handleSelectNode('nucleus')}
                  className={`cursor-pointer transition-colors duration-150 ${
                    activeNodeId === 'nucleus'
                      ? 'fill-cyan-500/20 stroke-cyan-400 stroke-2'
                      : 'fill-[#0B0E17] stroke-[#475569] stroke-1 hover:stroke-cyan-500/60'
                  }`}
                />
                <text
                  x="140"
                  y="78"
                  textAnchor="middle"
                  className="pointer-events-none fill-slate-400 text-[10px] font-medium"
                >
                  Nukleus
                </text>

                {/* Chromosome X Shape */}
                <g
                  onClick={() => handleSelectNode('chromosome')}
                  className="cursor-pointer"
                >
                  <rect
                    x="105"
                    y="98"
                    width="70"
                    height="92"
                    rx="14"
                    className={`transition-colors duration-150 ${
                      activeNodeId === 'chromosome'
                        ? 'fill-emerald-500/15 stroke-emerald-400 stroke-2'
                        : 'fill-transparent stroke-transparent hover:stroke-emerald-500/40'
                    }`}
                  />
                  <path
                    d="M122 108 C134 128, 134 156, 122 180 M158 108 C146 128, 146 156, 158 180"
                    fill="none"
                    stroke={activeNodeId === 'chromosome' ? '#34D399' : '#64748B'}
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="140"
                    cy="144"
                    r="6"
                    fill={activeNodeId === 'chromosome' ? '#06B6D4' : '#94A3B8'}
                  />
                </g>

                {/* DNA Double Helix Segment */}
                <g onClick={() => handleSelectNode('dna')} className="cursor-pointer">
                  <rect
                    x="86"
                    y="196"
                    width="108"
                    height="36"
                    rx="8"
                    className={`transition-colors duration-150 ${
                      activeNodeId === 'dna'
                        ? 'fill-cyan-500/20 stroke-cyan-400 stroke-2'
                        : 'fill-[#111827] stroke-[#334155] stroke-1 hover:stroke-cyan-400/60'
                    }`}
                  />
                  <path
                    d="M96 208 Q114 198, 132 214 T168 214 T184 208"
                    fill="none"
                    stroke="#06B6D4"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M96 220 Q114 230, 132 214 T168 214 T184 220"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.5"
                  />
                  <text
                    x="140"
                    y="227"
                    textAnchor="middle"
                    className="pointer-events-none fill-slate-200 text-[9px] font-mono"
                  >
                    Heliks DNA
                  </text>
                </g>

                {/* Gene & Allele Locus Highlight */}
                <g
                  onClick={() => handleSelectNode('gene-allele')}
                  className="cursor-pointer"
                >
                  <rect
                    x="110"
                    y="120"
                    width="60"
                    height="18"
                    rx="4"
                    className={`transition-colors duration-150 ${
                      activeNodeId === 'gene-allele'
                        ? 'fill-amber-500/30 stroke-amber-400 stroke-2'
                        : 'fill-amber-500/10 stroke-amber-500/50 stroke-1'
                    }`}
                  />
                  <text
                    x="140"
                    y="132"
                    textAnchor="middle"
                    className="pointer-events-none fill-amber-300 text-[9px] font-mono font-semibold"
                  >
                    Lokus Gen
                  </text>
                </g>
              </svg>
            </div>

            {/* Level Buttons */}
            <div className="flex flex-1 flex-col gap-2 w-full">
              {BIO_HIERARCHY_NODES.map((node) => {
                const isSelected = node.id === activeNodeId;
                const isVisited = exploredNodes.includes(node.id);
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleSelectNode(node.id)}
                    className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-500/10 text-slate-100'
                        : 'border-[#1E293B] bg-[#111827] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <span className="font-mono text-[11px] text-cyan-400">
                        {node.level} · {node.scale}
                      </span>
                      <p className="text-sm font-semibold text-slate-100">{node.title}</p>
                    </div>
                    {isVisited && (
                      <CheckCircle2
                        aria-label="Sudah dipelajari"
                        className="h-4 w-4 shrink-0 text-emerald-400"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Level Detail Card */}
        <div className="flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#111827] p-6 lg:col-span-5">
          <div>
            <p className="font-mono text-xs text-cyan-400">
              {activeNode.level} · Skala {activeNode.scale}
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold text-slate-100">
              {activeNode.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {activeNode.summary}
            </p>

            <div className="mt-6 border-t border-[#1E293B] pt-5">
              <p className="text-xs font-semibold text-slate-200">Poin Kunci Sains</p>
              <ul className="mt-3 space-y-2.5">
                {activeNode.keyFacts.map((fact, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <span className="mt-1 font-mono text-xs text-cyan-400">0{idx + 1}.</span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-[#1E293B] bg-[#0B0E17] p-4">
            <p className="text-xs font-medium text-emerald-400">Keterkaitan STEM</p>
            <p className="mt-1 text-sm text-slate-300">{activeNode.stemConnection}</p>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive DNA Base-Pair Builder */}
      <section className="mt-8 rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#1E293B] pb-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              2. Simulator Pasangan Basa DNA (Aturan Chargaff: A–T & G–C)
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {practiceMode
                ? 'Mode Uji Aktif: Klik kotak rantai bawah untuk memasangkan basa komplementer yang tepat.'
                : 'Klik basa pada rantai atas (5′ → 3′) untuk mengubah urutan nukleotida dan amati pasangan hidrogennya.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-[#1E293B] bg-[#111827] p-1">
              <button
                type="button"
                onClick={() => setPracticeMode(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  !practiceMode
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Mode Eksplorasi
              </button>
              <button
                type="button"
                onClick={() => {
                  setPracticeMode(true);
                  setUserGuesses(Array(dnaStrand.length).fill(null));
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  practiceMode
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Mode Uji Pasangan
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setDnaStrand(INITIAL_TEMPLATE);
                setUserGuesses(Array(INITIAL_TEMPLATE.length).fill(null));
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset DNA</span>
            </button>
          </div>
        </div>

        {/* DNA Ladder Grid */}
        <div className="mt-6 overflow-x-auto pb-2">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-9 items-center gap-3 text-center">
              <div className="text-left text-xs font-mono text-slate-400">
                Rantai 1 (5′→3′)
              </div>
              {dnaStrand.map((base, idx) => (
                <button
                  key={`top-${idx}`}
                  type="button"
                  onClick={() => cycleStrandBase(idx)}
                  title="Klik untuk mengganti basa nitrogen"
                  className={`flex flex-col items-center justify-center rounded-lg border py-3 font-mono transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${BASE_INFO[base].color}`}
                >
                  <span className="text-lg font-bold">{base}</span>
                  <span className="text-[10px] opacity-80">{BASE_INFO[base].name}</span>
                </button>
              ))}

              {/* Hydrogen Bonds Row */}
              <div className="text-left text-xs font-mono text-slate-500">
                Ikatan Hidrogen
              </div>
              {dnaStrand.map((base, idx) => {
                const bonds = BASE_INFO[base].bonds;
                return (
                  <div
                    key={`bond-${idx}`}
                    className="flex flex-col items-center justify-center py-1 font-mono text-xs text-slate-400"
                  >
                    <span>{bonds === 2 ? '═' : '≡'}</span>
                    <span className="text-[10px] text-slate-500">{bonds} H</span>
                  </div>
                );
              })}

              {/* Complementary Strand */}
              <div className="text-left text-xs font-mono text-slate-400">
                Rantai 2 (3′←5′)
              </div>
              {dnaStrand.map((base, idx) => {
                const expected = COMPLEMENT[base];
                const shown = practiceMode ? userGuesses[idx] : expected;
                const isCorrect = shown === expected;

                if (!practiceMode) {
                  return (
                    <div
                      key={`bot-${idx}`}
                      className={`flex flex-col items-center justify-center rounded-lg border py-3 font-mono ${BASE_INFO[expected].color}`}
                    >
                      <span className="text-lg font-bold">{expected}</span>
                      <span className="text-[10px] opacity-80">
                        {BASE_INFO[expected].name}
                      </span>
                    </div>
                  );
                }

                return (
                  <button
                    key={`guess-${idx}`}
                    type="button"
                    onClick={() => cycleUserGuess(idx)}
                    className={`flex flex-col items-center justify-center rounded-lg border py-3 font-mono transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                      shown === null
                        ? 'border-dashed border-slate-600 bg-[#111827] text-slate-400 hover:border-cyan-400'
                        : isCorrect
                        ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                        : 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    <span className="text-lg font-bold">{shown ?? '?'}</span>
                    <span className="text-[10px]">
                      {shown === null
                        ? 'Pilih Basa'
                        : isCorrect
                        ? 'Tepat'
                        : 'Coba Lagi'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E293B] pt-4 text-xs text-slate-300">
          <span>
            Legenda: Purin (Adenin, Guanin) berpasangan spesifik dengan Pirimidin (Timin, Sitosin).
          </span>
          {practiceMode && (
            <span className="font-mono font-semibold text-cyan-400 tabular-nums">
              Pasangan Benar: {correctPairCount} / {dnaStrand.length}
            </span>
          )}
        </div>
      </section>

      {/* Section 3: Allele, Genotype & Phenotype Simulator */}
      <section className="mt-8 grid grid-cols-1 gap-6 rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="font-display text-lg font-semibold text-slate-100">
            3. Eksplorasi Genotipe, Alel & Fenotipe
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Ubah alel pada pasangan kromosom homolog dari induk betina dan jantan untuk melihat
            bagaimana genotipe menentukan penampakan fisik (fenotipe).
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[#1E293B] bg-[#111827] p-4">
              <p className="text-xs font-medium text-slate-400">Kromosom dari Ibu (Betina)</p>
              <div className="mt-3 flex gap-2">
                {(['B', 'b'] as const).map((a) => (
                  <button
                    key={`m-${a}`}
                    type="button"
                    onClick={() => setMaternalAllele(a)}
                    className={`flex-1 rounded-lg border py-2.5 font-mono text-sm font-semibold transition-colors ${
                      maternalAllele === a
                        ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                        : 'border-[#1E293B] bg-[#0B0E17] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {a} ({a === 'B' ? 'Bulat' : 'Kisut'})
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#1E293B] bg-[#111827] p-4">
              <p className="text-xs font-medium text-slate-400">Kromosom dari Ayah (Jantan)</p>
              <div className="mt-3 flex gap-2">
                {(['B', 'b'] as const).map((a) => (
                  <button
                    key={`p-${a}`}
                    type="button"
                    onClick={() => setPaternalAllele(a)}
                    className={`flex-1 rounded-lg border py-2.5 font-mono text-sm font-semibold transition-colors ${
                      paternalAllele === a
                        ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                        : 'border-[#1E293B] bg-[#0B0E17] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {a} ({a === 'B' ? 'Bulat' : 'Kisut'})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#111827] p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-400">Hasil Kombinasi Lokus</p>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-mono text-3xl font-bold text-slate-100">
                  {genotypePair}
                </span>
                <span className={`text-sm font-semibold ${genotypeStatus.toneClass}`}>
                  {genotypeStatus.title}
                </span>
              </div>
            </div>

            {/* SVG Seed Visual */}
            <svg
              viewBox="0 0 80 80"
              className="h-16 w-16 shrink-0"
              role="img"
              aria-label={genotypeStatus.phenotype}
            >
              {genotypePair === 'bb' ? (
                <path
                  d="M22,25 Q30,15 44,22 Q58,18 62,34 Q66,48 56,58 Q40,66 26,56 Q14,44 22,25 Z"
                  fill="#059669"
                  stroke="#34D399"
                  strokeWidth="2"
                />
              ) : (
                <circle
                  cx="40"
                  cy="40"
                  r="24"
                  fill="#10B981"
                  stroke="#6EE7B7"
                  strokeWidth="2"
                />
              )}
            </svg>
          </div>

          <div className="mt-4 border-t border-[#1E293B] pt-4">
            <p className="text-sm font-semibold text-slate-100">
              Fenotipe: {genotypeStatus.phenotype}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {genotypeStatus.summary}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
