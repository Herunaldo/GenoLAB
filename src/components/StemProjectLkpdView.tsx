import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Printer,
  RotateCcw,
  Sprout,
  Trash2,
} from 'lucide-react';
import {
  LKPD_STEM_PROMPTS,
  RICE_GERMPLASM_BANK,
} from '../data/learningContent';
import {
  LkpdData,
  SavedLabRecord,
  StemMissionState,
} from '../types/genetics';
import { runGeneticsCross } from '../utils/geneticsEngine';
import { ResilientImage } from './ResilientImage';

interface StemProjectLkpdViewProps {
  mission: StemMissionState;
  onUpdateMission: (next: StemMissionState) => void;
  lkpd: LkpdData;
  onUpdateLkpd: (next: LkpdData) => void;
  onSaveRecord: (record: SavedLabRecord) => void;
  onRemoveRecord: (id: string) => void;
  onOpenDatabase: () => void;
}

export function StemProjectLkpdView({
  mission,
  onUpdateMission,
  lkpd,
  onUpdateLkpd,
  onSaveRecord,
  onRemoveRecord,
  onOpenDatabase,
}: StemProjectLkpdViewProps) {
  const [subTab, setSubTab] = useState<'mission' | 'lkpd'>('mission');
  const [mathAnswerInput, setMathAnswerInput] = useState<string>('');
  const [mathError, setMathError] = useState<string>('');
  const [missionSavedToast, setMissionSavedToast] = useState<boolean>(false);

  const p1Variety =
    RICE_GERMPLASM_BANK.find((v) => v.id === mission.selectedP1Id) ??
    RICE_GERMPLASM_BANK[0];
  const p2Variety =
    RICE_GERMPLASM_BANK.find((v) => v.id === mission.selectedP2Id) ??
    RICE_GERMPLASM_BANK[1];

  const f1Result = useMemo(
    () =>
      runGeneticsCross(
        'stem-crop',
        p1Variety.genotype,
        p2Variety.genotype,
        100
      ),
    [p1Variety.genotype, p2Variety.genotype]
  );

  // Check if F1 carries both p and B alleles needed for F2 elite ppB_
  const f1Cells = f1Result.cells.flat();
  const hasHeterozygousF1 = f1Cells.some((c) => c.genotype === 'PpBb');
  const hasDirectEliteF1 = f1Cells.some(
    (c) => c.cropMetrics?.isEliteTarget === true
  );

  const f2Result = useMemo(() => {
    if (!hasHeterozygousF1) return null;
    return runGeneticsCross('stem-crop', 'PpBb', 'PpBb', 160);
  }, [hasHeterozygousF1]);

  const f2ElitePercent = useMemo(() => {
    if (!f2Result) return 0;
    const flat = f2Result.cells.flat();
    const eliteCount = flat.filter((c) => c.cropMetrics?.isEliteTarget).length;
    return Number(((eliteCount / flat.length) * 100).toFixed(2));
  }, [f2Result]);

  const handleRunF1 = () => {
    onUpdateMission({
      ...mission,
      f1CrossDone: true,
      f2CrossDone: false,
      mathVerified: false,
      completed: false,
      generationCount: 1,
    });
    setMathError('');
  };

  const handleRunF2 = () => {
    onUpdateMission({
      ...mission,
      f2CrossDone: true,
      generationCount: 2,
      bestEliteRatio: f2ElitePercent,
    });
  };

  const handleVerifyMath = (selectedOption: string) => {
    setMathAnswerInput(selectedOption);
    if (selectedOption === '18.75') {
      setMathError('');
      onUpdateMission({
        ...mission,
        mathVerified: true,
        completed: true,
        bestEliteRatio: 18.75,
      });
    } else {
      setMathError(
        'Periksa kembali sel F2 (PpBb × PpBb): hanya kombinasi ppBB (1/16) dan ppBb (2/16) yang pendek sekaligus berbulir lebat.'
      );
    }
  };

  const handleSaveMissionToLkpd = () => {
    onSaveRecord({
      id: `stem-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      modeName: 'Proyek STEM Pemuliaan Padi (F2)',
      parent1: `${p1Variety.genotype} (${p1Variety.code})`,
      parent2: `${p2Variety.genotype} (${p2Variety.code})`,
      sampleSize: 160,
      theoreticalSummary: 'Target Unggul ppB_ (Pendek Kokoh + Bulir Lebat): 18.75% (3/16)',
      empiricalSummary: `Proyek selesai dalam ${mission.generationCount} generasi · Potensi hasil 8,6 ton/ha`,
    });
    setMissionSavedToast(true);
    setTimeout(() => setMissionSavedToast(false), 2600);
  };

  const handleResetMission = () => {
    onUpdateMission({
      completed: false,
      generationCount: 0,
      bestEliteRatio: 0,
      selectedP1Id: 'var-a',
      selectedP2Id: 'var-b',
      f1CrossDone: false,
      f2CrossDone: false,
      mathVerified: false,
    });
    setMathAnswerInput('');
    setMathError('');
  };

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-8 lg:px-10">
      {/* Header & Sub-tab Switcher */}
      <div className="no-print flex flex-col justify-between gap-4 border-b border-[#1E293B] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-emerald-400">
            Modul 03 · Proyek Rekayasa & Jurnal Pengamatan
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
            Misi Pemuliaan Tanaman STEM & LKPD Digital
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Pilih bagian Proyek STEM atau LKPD"
          className="flex items-center gap-1 rounded-xl border border-[#1E293B] bg-[#0B0E17] p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={subTab === 'mission'}
            onClick={() => setSubTab('mission')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'mission'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Misi Proyek STEM
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={subTab === 'lkpd'}
            onClick={() => setSubTab('lkpd')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'lkpd'
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            LKPD Interaktif ({lkpd.records.length})
          </button>
        </div>
      </div>

      {subTab === 'mission' ? (
        <div className="mt-8 space-y-8">
          {/* Mission Briefing Split */}
          <section className="grid grid-cols-1 gap-6 rounded-2xl border border-[#1E293B] bg-[#0B0E17] p-6 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-emerald-400">
                    Tantangan Rekayasa Pangan (Engineering Design Challenge)
                  </span>
                  <span
                    className={`font-mono text-xs font-semibold ${
                      mission.completed ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {mission.completed ? '● Misi Selesai' : '▲ Tahap Berjalan'}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-bold text-slate-100 sm:text-2xl">
                  Rekayasa Varietas Padi Pendek Tahan Rebah & Bulir Lebat
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Lahan pertanian pesisir sering diterjang angin kencang yang merobohkan
                  tanaman padi berbatang tinggi (<span className="font-mono text-slate-100">PPBB</span>, 145 cm),
                  sedangkan varietas kerdil (<span className="font-mono text-slate-100">ppbb</span>, 88 cm)
                  memiliki jumlah bulir terlalu sedikit. Rancang persilangan untuk memperoleh
                  bibit unggul berbatang pendek (<span className="font-mono text-emerald-300">pp</span>) dan
                  bulir lebat (<span className="font-mono text-emerald-300">B_</span>) dengan potensi panen{' '}
                  <span className="font-mono text-slate-100">8,6 ton/ha</span>!
                </p>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#1E293B] pt-5">
                <div>
                  <p className="text-xs text-slate-400">Target Fenotipe</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-emerald-400">
                    ppBB / ppBb
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Generasi Tempuh</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                    {mission.generationCount} Generasi
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Efisiensi Panen</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-cyan-400 tabular-nums">
                    {mission.completed ? '8,6 ton/ha (+38%)' : 'Menunggu F2'}
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#1E293B] lg:col-span-5">
              <ResilientImage
                src="/src/assets/images/crop_breeding_rice_stem_1795852355756.jpg"
                alt="Ruang tumbuh hidroponik riset pemuliaan tanaman padi unggul berbatang pendek dan berbulir lebat"
                fallbackTitle="Ruang Riset Pemuliaan Padi STEM"
                className="h-60 w-full object-cover lg:h-full"
              />
            </div>
          </section>

          {/* Step 1: Germplasm Selection */}
          <section className="rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-100">
                  Langkah 1. Pilih Dua Galur Induk dari Bank Plasma Nutfah
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Pilih pasangan induk P1 dan P2 yang membawa kombinasi alel{' '}
                  <span className="font-mono text-slate-200">p</span> (pendek) dan{' '}
                  <span className="font-mono text-slate-200">B</span> (bulir lebat).
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetMission}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2 text-xs text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Ulangi Misi</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {RICE_GERMPLASM_BANK.map((v) => {
                const isP1 = mission.selectedP1Id === v.id;
                const isP2 = mission.selectedP2Id === v.id;
                return (
                  <div
                    key={v.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 ${
                      isP1 || isP2
                        ? 'border-cyan-500/60 bg-[#111827]'
                        : 'border-[#1E293B] bg-[#111827]/70'
                    }`}
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-cyan-400">
                          {v.code}
                        </span>
                        <span className="font-mono text-base font-bold text-slate-100">
                          {v.genotype}
                        </span>
                      </div>
                      <h4 className="mt-2 font-display text-sm font-semibold text-slate-100">
                        {v.name}
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">{v.description}</p>
                      <div className="mt-3 space-y-1 border-t border-[#1E293B] pt-2.5 font-mono text-xs text-slate-300 tabular-nums">
                        <p>Tinggi: {v.heightCm} cm · {v.lodgingRisk}</p>
                        <p>Hasil: {v.yieldTonPerHa} ton/ha</p>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMission({
                            ...mission,
                            selectedP1Id: v.id,
                            f1CrossDone: false,
                            f2CrossDone: false,
                            mathVerified: false,
                            completed: false,
                          })
                        }
                        className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition-colors ${
                          isP1
                            ? 'border-cyan-500 bg-cyan-500 text-slate-950'
                            : 'border-[#1E293B] bg-[#0B0E17] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {isP1 ? 'Terpilih P1' : 'Jadikan P1'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMission({
                            ...mission,
                            selectedP2Id: v.id,
                            f1CrossDone: false,
                            f2CrossDone: false,
                            mathVerified: false,
                            completed: false,
                          })
                        }
                        className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition-colors ${
                          isP2
                            ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                            : 'border-[#1E293B] bg-[#0B0E17] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {isP2 ? 'Terpilih P2' : 'Jadikan P2'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E293B] pt-5">
              <div className="text-sm text-slate-300">
                Pasangan terpilih:{' '}
                <span className="font-mono font-semibold text-cyan-400">
                  {p1Variety.genotype}
                </span>{' '}
                ×{' '}
                <span className="font-mono font-semibold text-emerald-400">
                  {p2Variety.genotype}
                </span>
              </div>
              <button
                type="button"
                onClick={handleRunF1}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
              >
                <Sprout className="h-4 w-4" />
                <span>Silangkan Menjadi Generasi F1</span>
              </button>
            </div>
          </section>

          {/* Step 2: F1 Results & Prompt to F2 */}
          {mission.f1CrossDone && (
            <section className="rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6">
              <h3 className="font-display text-lg font-semibold text-slate-100">
                Langkah 2. Evaluasi Generasi F1
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {f1Result.phenotypeStats.map((stat) => (
                  <div
                    key={stat.key}
                    className="rounded-lg border border-[#1E293B] bg-[#111827] p-4"
                  >
                    <p className="font-mono text-sm font-bold text-slate-100">
                      {stat.label} — {stat.percentage}%
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Genotipe dominan F1:{' '}
                      <span className="font-mono text-cyan-300">
                        {f1Result.genotypeStats.map((g) => g.label).join(', ')}
                      </span>
                    </p>
                  </div>
                ))}
              </div>

              {hasHeterozygousF1 ? (
                <div className="mt-5 flex flex-col justify-between gap-4 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 sm:flex-row sm:items-center">
                  <p className="text-sm text-slate-200">
                    Seluruh F1 (<span className="font-mono font-semibold">PpBb</span>) masih
                    berbatang tinggi karena alel <span className="font-mono">P</span> menutupi{' '}
                    <span className="font-mono">p</span>. Silangkan sesama F1 (
                    <span className="font-mono">PpBb × PpBb</span>) untuk memunculkan sifat
                    batang pendek tahan rebah (<span className="font-mono">pp</span>) pada F2!
                  </p>
                  <button
                    type="button"
                    onClick={handleRunF2}
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
                  >
                    <span>Silangkan F1 × F1 → F2</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : !hasDirectEliteF1 ? (
                <div className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                  Kombinasi induk yang Anda pilih tidak membawa kedua alel target (
                  <span className="font-mono">p</span> dan <span className="font-mono">B</span>)
                  sekaligus. Coba pilih pasangan <span className="font-mono">PPBB</span> dengan{' '}
                  <span className="font-mono">ppbb</span> pada Langkah 1!
                </div>
              ) : null}
            </section>
          )}

          {/* Step 3: F2 Results & Mathematical Verification */}
          {mission.f2CrossDone && f2Result && (
            <section className="rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-slate-100">
                  Langkah 3. Analisis Matematis F2 (PpBb × PpBb)
                </h3>
                <span className="font-mono text-xs text-emerald-400">
                  16 Kombinasi · 160 Sampel Tanaman Uji
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {f2Result.phenotypeStats.map((s) => {
                  const isTarget = s.label.includes('Unggul');
                  return (
                    <div
                      key={s.key}
                      className={`rounded-lg border p-4 ${
                        isTarget
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-[#1E293B] bg-[#111827]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-slate-200">{s.label}</p>
                      <p className="mt-2 font-mono text-2xl font-bold text-slate-100 tabular-nums">
                        {s.percentage}%
                      </p>
                      <p className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
                        Rasio: {s.count}/16 · Sampel: {s.empiricalCount}/160
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Math Verification Gate */}
              <div className="mt-6 border-t border-[#1E293B] pt-5">
                <p className="text-sm font-semibold text-slate-100">
                  Verifikasi Matematika (Mathematics): Berapa persentase peluang teoritis
                  diperolehnya bibit padi unggul (<span className="font-mono">ppBB</span> dan{' '}
                  <span className="font-mono">ppBb</span>) dari persilangan F1 × F1?
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {[
                    { val: '56.25', label: '56,25% (9/16)' },
                    { val: '18.75', label: '18,75% (3/16)' },
                    { val: '6.25', label: '6,25% (1/16)' },
                    { val: '25', label: '25,00% (4/16)' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => handleVerifyMath(opt.val)}
                      className={`rounded-lg border px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                        mathAnswerInput === opt.val
                          ? opt.val === '18.75'
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                            : 'border-rose-500 bg-rose-500/20 text-rose-300'
                          : 'border-[#1E293B] bg-[#111827] text-slate-200 hover:border-cyan-500'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {mathError && (
                  <p className="mt-3 text-xs font-medium text-rose-400">{mathError}</p>
                )}

                {mission.completed && (
                  <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-emerald-500/50 bg-emerald-500/10 p-5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      <div>
                        <p className="text-sm font-bold text-emerald-300">
                          Misi Pemuliaan STEM Berhasil Diselesaikan!
                        </p>
                        <p className="mt-1 text-xs text-slate-200">
                          Anda berhasil merekayasa galur unggul tahan rebah berbulir lebat (3/16 =
                          18,75% di F2) dengan potensi panen meningkat menjadi 8,6 ton/ha.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveMissionToLkpd}
                      className="shrink-0 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
                    >
                      {missionSavedToast ? 'Tersimpan ke LKPD!' : 'Catat ke LKPD Digital'}
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      ) : (
        /* LKPD DIGITAL INTERAKTIF */
        <div className="mt-8 space-y-6">
          <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E293B] bg-[#0B0E17] p-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Lembar Kerja Peserta Didik (LKPD) Digital
              </h2>
              <p className="text-xs text-slate-400">
                Seluruh isian tersimpan otomatis di peramban dan dapat dicetak sebagai dokumen PDF.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenDatabase}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 whitespace-nowrap"
              >
                <span>Simpan ke Google Sheets</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 whitespace-nowrap"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>

          <div className="print-only-panel rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6 space-y-8">
            {/* Student Identity */}
            <div>
              <h3 className="print-text-dark font-display text-base font-semibold text-slate-100">
                A. Identitas Peserta Didik
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-slate-400">Nama Lengkap</label>
                  <input
                    type="text"
                    value={lkpd.studentName}
                    onChange={(e) =>
                      onUpdateLkpd({ ...lkpd, studentName: e.target.value })
                    }
                    placeholder="Contoh: Nadia Pratama"
                    className="print-only-panel print-text-dark mt-1.5 w-full rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400">Kelas</label>
                  <input
                    type="text"
                    value={lkpd.studentClass}
                    onChange={(e) =>
                      onUpdateLkpd({ ...lkpd, studentClass: e.target.value })
                    }
                    placeholder="Contoh: IX-A"
                    className="print-only-panel print-text-dark mt-1.5 w-full rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400">Kelompok</label>
                  <input
                    type="text"
                    value={lkpd.groupName}
                    onChange={(e) =>
                      onUpdateLkpd({ ...lkpd, groupName: e.target.value })
                    }
                    placeholder="Contoh: Kelompok Mendel 2"
                    className="print-only-panel print-text-dark mt-1.5 w-full rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Observation Data Table */}
            <div className="border-t border-[#1E293B] pt-6">
              <h3 className="print-text-dark font-display text-base font-semibold text-slate-100">
                B. Tabel Data Pengamatan Laboratorium Virtual
              </h3>
              {lkpd.records.length === 0 ? (
                <p className="mt-3 rounded-lg border border-dashed border-[#334155] p-5 text-center text-sm text-slate-400">
                  Belum ada data eksperimen yang disimpan. Buka menu Lab Persilangan lalu klik
                  tombol &ldquo;Simpan Data ke LKPD&rdquo; untuk merekam hasil percobaan.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#1E293B] text-slate-400">
                        <th className="pb-2.5 pr-3">Waktu</th>
                        <th className="pb-2.5 pr-3">Modul Eksperimen</th>
                        <th className="pb-2.5 pr-3">Persilangan (P1 × P2)</th>
                        <th className="pb-2.5 pr-3">Hasil Teoritis</th>
                        <th className="pb-2.5 pr-3">Hasil Sampel (N)</th>
                        <th className="no-print pb-2.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E293B]">
                      {lkpd.records.map((rec) => (
                        <tr key={rec.id} className="print-text-dark text-slate-200">
                          <td className="py-3 pr-3 font-mono tabular-nums">{rec.timestamp}</td>
                          <td className="py-3 pr-3 font-medium">{rec.modeName}</td>
                          <td className="py-3 pr-3 font-mono">
                            {rec.parent1} × {rec.parent2}
                          </td>
                          <td className="py-3 pr-3">{rec.theoreticalSummary}</td>
                          <td className="py-3 pr-3 font-mono">
                            N={rec.sampleSize}: {rec.empiricalSummary}
                          </td>
                          <td className="no-print py-3 text-right">
                            <button
                              type="button"
                              onClick={() => onRemoveRecord(rec.id)}
                              aria-label="Hapus baris pengamatan"
                              className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* STEM Analysis Questions */}
            <div className="border-t border-[#1E293B] pt-6 space-y-5">
              <h3 className="print-text-dark font-display text-base font-semibold text-slate-100">
                C. Pertanyaan Analisis S-T-E-M & Kesimpulan
              </h3>

              {(
                [
                  { key: 'science', label: '1. Analisis Science (Konsep Genetika)' },
                  { key: 'technology', label: '2. Analisis Technology (Simulasi Digital)' },
                  { key: 'engineering', label: '3. Analisis Engineering (Pemuliaan Pangan)' },
                  { key: 'mathematics', label: '4. Analisis Mathematics (Probabilitas & Sampel)' },
                ] as const
              ).map((item) => (
                <div key={item.key}>
                  <label className="print-text-dark block text-xs font-semibold text-cyan-400">
                    {item.label}
                  </label>
                  <p className="print-text-dark mt-1 text-sm text-slate-200">
                    {LKPD_STEM_PROMPTS[item.key]}
                  </p>
                  <textarea
                    rows={3}
                    value={lkpd.answers[item.key]}
                    onChange={(e) =>
                      onUpdateLkpd({
                        ...lkpd,
                        answers: { ...lkpd.answers, [item.key]: e.target.value },
                      })
                    }
                    placeholder="Tuliskan jawaban hasil pengamatan Anda di sini..."
                    className="print-only-panel print-text-dark mt-2 w-full rounded-lg border border-[#1E293B] bg-[#111827] p-3 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              ))}

              <div>
                <label className="print-text-dark block text-xs font-semibold text-emerald-400">
                  5. Kesimpulan Akhir Percobaan
                </label>
                <textarea
                  rows={3}
                  value={lkpd.answers.conclusion}
                  onChange={(e) =>
                    onUpdateLkpd({
                      ...lkpd,
                      answers: { ...lkpd.answers, conclusion: e.target.value },
                    })
                  }
                  placeholder="Rumuskan kesimpulan Anda mengenai Hukum Mendel, pewarisan sifat manusia, dan penerapan STEM..."
                  className="print-only-panel print-text-dark mt-2 w-full rounded-lg border border-[#1E293B] bg-[#111827] p-3 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
