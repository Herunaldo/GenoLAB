import { useMemo, useState } from 'react';
import { BookmarkPlus, Check, Droplets, RotateCcw, Shuffle } from 'lucide-react';
import { CROSSING_MODES, runGeneticsCross } from '../utils/geneticsEngine';
import {
  CrossingMode,
  PunnettCell,
  SavedLabRecord,
  SemanticTone,
} from '../types/genetics';

interface VirtualLabViewProps {
  onSaveToLkpd: (record: SavedLabRecord) => void;
}

const TONE_CELL_STYLES: Record<SemanticTone, string> = {
  emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400',
  cyan: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200 hover:border-cyan-400',
  amber: 'border-amber-500/40 bg-amber-500/10 text-amber-200 hover:border-amber-400',
  rose: 'border-rose-500/40 bg-rose-500/10 text-rose-200 hover:border-rose-400',
  slate: 'border-slate-600/50 bg-slate-800/40 text-slate-200 hover:border-slate-400',
};

const TONE_BAR_COLORS: Record<SemanticTone, string> = {
  emerald: 'bg-emerald-400',
  cyan: 'bg-cyan-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
  slate: 'bg-slate-400',
};

export function VirtualLabView({ onSaveToLkpd }: VirtualLabViewProps) {
  const [activeMode, setActiveMode] = useState<CrossingMode>('mendel-mono-full');
  const modeConfig =
    CROSSING_MODES.find((m) => m.id === activeMode) ?? CROSSING_MODES[0];

  const [p1Genotype, setP1Genotype] = useState<string>(modeConfig.defaultP1);
  const [p2Genotype, setP2Genotype] = useState<string>(modeConfig.defaultP2);
  const [sampleSize, setSampleSize] = useState<number>(100);
  const [resampleNonce, setResampleNonce] = useState<number>(0);
  const [selectedCell, setSelectedCell] = useState<PunnettCell | null>(null);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const handleModeChange = (mode: CrossingMode) => {
    const nextCfg = CROSSING_MODES.find((m) => m.id === mode) ?? CROSSING_MODES[0];
    setActiveMode(mode);
    setP1Genotype(nextCfg.defaultP1);
    setP2Genotype(nextCfg.defaultP2);
    setSelectedCell(null);
    setSavedNotice(false);
  };

  const crossResult = useMemo(() => {
    void resampleNonce;
    return runGeneticsCross(activeMode, p1Genotype, p2Genotype, sampleSize);
  }, [activeMode, p1Genotype, p2Genotype, sampleSize, resampleNonce]);

  const inspectedCell = selectedCell ?? crossResult.cells[0]?.[0] ?? null;

  const handleSaveRun = () => {
    const theoreticalSummary = crossResult.phenotypeStats
      .map((s) => `${s.label} (${s.percentage}%)`)
      .join(', ');
    const empiricalSummary = crossResult.phenotypeStats
      .map((s) => `${s.label}: ${s.empiricalCount}/${crossResult.sampleSize}`)
      .join(', ');

    onSaveToLkpd({
      id: `${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      modeName: modeConfig.title,
      parent1: `${crossResult.parent1Genotype} (${crossResult.parent1Label})`,
      parent2: `${crossResult.parent2Genotype} (${crossResult.parent2Label})`,
      sampleSize: crossResult.sampleSize,
      theoreticalSummary,
      empiricalSummary,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const colsCount = crossResult.gametesP2.length;

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-8 lg:px-10">
      {/* Top Mode Switcher Toolbar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#1E293B] pb-5">
        <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              Modul 02 · Laboratorium Persilangan Digital
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-100">
              {modeConfig.title}
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            {modeConfig.organism} · {modeConfig.lawNote}
          </p>
        </div>

        {/* Mode Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Pilih modul eksperimen persilangan"
          className="flex flex-wrap gap-1.5 rounded-xl border border-[#1E293B] bg-[#0B0E17] p-1.5"
        >
          {CROSSING_MODES.map((m) => {
            const active = m.id === activeMode;
            return (
              <button
                key={m.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleModeChange(m.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                  active
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-[#111827] hover:text-white'
                }`}
              >
                {m.shortTitle}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Split Console */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Control & Parameter Column */}
        <aside className="flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#0B0E17] p-5 lg:col-span-4">
          <div className="space-y-5">
            <div>
              <label
                htmlFor="select-p1"
                className="block text-xs font-semibold text-slate-200"
              >
                {modeConfig.parent1Title}
              </label>
              <select
                id="select-p1"
                value={p1Genotype}
                onChange={(e) => {
                  setP1Genotype(e.target.value);
                  setSelectedCell(null);
                }}
                className="mt-2 w-full rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2.5 font-mono text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                {modeConfig.parent1Options.map((opt) => (
                  <option key={opt.id} value={opt.genotype}>
                    {opt.label} — {opt.phenotype}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-400">
                Gamet terbentuk:{' '}
                <span className="font-mono text-cyan-300">
                  {crossResult.gametesP1.join(', ')}
                </span>
              </p>
            </div>

            <div>
              <label
                htmlFor="select-p2"
                className="block text-xs font-semibold text-slate-200"
              >
                {modeConfig.parent2Title}
              </label>
              <select
                id="select-p2"
                value={p2Genotype}
                onChange={(e) => {
                  setP2Genotype(e.target.value);
                  setSelectedCell(null);
                }}
                className="mt-2 w-full rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2.5 font-mono text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                {modeConfig.parent2Options.map((opt) => (
                  <option key={opt.id} value={opt.genotype}>
                    {opt.label} — {opt.phenotype}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-400">
                Gamet terbentuk:{' '}
                <span className="font-mono text-emerald-300">
                  {crossResult.gametesP2.join(', ')}
                </span>
              </p>
            </div>

            {/* Stochastic Sample Size Selector */}
            <div className="border-t border-[#1E293B] pt-4">
              <p className="text-xs font-semibold text-slate-200">
                Ukuran Sampel Simulasi Acak (N)
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Uji perbandingan rasio teoritis dengan simulasi populasi acak.
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {[16, 100, 1000].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSampleSize(n)}
                    className={`rounded-lg border py-2 font-mono text-xs font-semibold tabular-nums transition-colors ${
                      sampleSize === n
                        ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                        : 'border-[#1E293B] bg-[#111827] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    N = {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 space-y-2.5 border-t border-[#1E293B] pt-5">
            <button
              type="button"
              onClick={() => setResampleNonce((n) => n + 1)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
            >
              <Shuffle className="h-4 w-4" />
              <span>Jalankan Simulasi Acak</span>
            </button>

            <button
              type="button"
              onClick={handleSaveRun}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#1E293B] bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-emerald-500/60 hover:text-emerald-300"
            >
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-300">Tersimpan ke Tabel LKPD</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  <span>Simpan Data ke LKPD</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleModeChange(activeMode)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs text-slate-400 hover:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Parameter Bawaan</span>
            </button>
          </div>
        </aside>

        {/* Main Stage: Punnett Square & Special Inspectors */}
        <section className="flex flex-col gap-6 rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Diagram Papan Catur Punnett ({crossResult.gametesP1.length} ×{' '}
                {crossResult.gametesP2.length})
              </h2>
              <p className="text-xs text-slate-400">
                Klik sel keturunan mana saja untuk memeriksa genotipe, fenotipe, dan analisisnya.
              </p>
            </div>
            <div className="font-mono text-xs text-slate-300">
              P: {crossResult.parent1Genotype} × {crossResult.parent2Genotype}
            </div>
          </div>

          {/* Interactive Punnett Matrix */}
          <div className="overflow-x-auto">
            <div
              className="grid gap-2 min-w-[420px]"
              style={{
                gridTemplateColumns: `96px repeat(${colsCount}, minmax(105px, 1fr))`,
              }}
            >
              {/* Top-left corner */}
              <div className="flex items-center justify-center rounded-lg border border-[#1E293B] bg-[#111827] p-2 text-center font-mono text-[11px] text-slate-400">
                P1 \ P2
              </div>

              {/* P2 Gametes Header */}
              {crossResult.gametesP2.map((g2, idx) => (
                <div
                  key={`g2-${idx}`}
                  className="flex items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 py-2.5 font-mono text-sm font-semibold text-emerald-300"
                >
                  {g2}
                </div>
              ))}

              {/* Matrix Rows */}
              {crossResult.cells.map((row, rIdx) => (
                <div key={`row-wrap-${rIdx}`} className="contents">
                  <div className="flex items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2 py-3 font-mono text-sm font-semibold text-cyan-300">
                    {crossResult.gametesP1[rIdx]}
                  </div>
                  {row.map((cell) => {
                    const isSelected =
                      inspectedCell?.row === cell.row && inspectedCell?.col === cell.col;
                    return (
                      <button
                        key={`${cell.row}-${cell.col}`}
                        type="button"
                        onClick={() => setSelectedCell(cell)}
                        className={`flex flex-col items-center justify-center rounded-lg border p-2.5 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                          TONE_CELL_STYLES[cell.tone]
                        } ${isSelected ? 'ring-2 ring-cyan-400' : ''}`}
                      >
                        <span className="font-mono text-sm font-bold">
                          {cell.genotypeDisplay}
                        </span>
                        <span className="mt-1 text-[11px] leading-tight opacity-90">
                          {cell.phenotype}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Cell Inspector Detail */}
          {inspectedCell && (
            <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-lg font-bold text-cyan-400">
                    {inspectedCell.genotypeDisplay}
                  </span>
                  <span className="text-sm font-semibold text-slate-100">
                    {inspectedCell.phenotype}
                  </span>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  Gamet: {inspectedCell.gameteP1} + {inspectedCell.gameteP2}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-300">{inspectedCell.detailNote}</p>

              {/* Virtual Serum Agglutination Slide when in Blood Group Mode */}
              {activeMode === 'blood-abo-rh' && inspectedCell.bloodGroup && (
                <div className="mt-4 border-t border-[#1E293B] pt-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                    <Droplets className="h-4 w-4" />
                    <span>
                      Simulasi Uji Aglutinasi Serum Darah ({inspectedCell.phenotype})
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      {
                        label: 'Reagen Anti-A',
                        clumps: inspectedCell.bloodGroup.antiA,
                        reason: inspectedCell.bloodGroup.antiA
                          ? 'Menggumpal (Antigen A ada)'
                          : 'Larut (Tanpa Antigen A)',
                      },
                      {
                        label: 'Reagen Anti-B',
                        clumps: inspectedCell.bloodGroup.antiB,
                        reason: inspectedCell.bloodGroup.antiB
                          ? 'Menggumpal (Antigen B ada)'
                          : 'Larut (Tanpa Antigen B)',
                      },
                      {
                        label: 'Reagen Anti-D (Rh)',
                        clumps: inspectedCell.bloodGroup.antiD,
                        reason: inspectedCell.bloodGroup.antiD
                          ? 'Menggumpal (Rh+)'
                          : 'Larut (Rh-)',
                      },
                    ].map((well) => (
                      <div
                        key={well.label}
                        className="flex items-center gap-3 rounded-lg border border-[#1E293B] bg-[#0B0E17] p-3"
                      >
                        {/* Reaction Well SVG */}
                        <svg
                          viewBox="0 0 44 44"
                          className="h-11 w-11 shrink-0"
                          aria-hidden="true"
                        >
                          <circle
                            cx="22"
                            cy="22"
                            r="19"
                            fill="#111827"
                            stroke={well.clumps ? '#F43F5E' : '#334155'}
                            strokeWidth="1.5"
                          />
                          {well.clumps ? (
                            <>
                              <circle cx="15" cy="16" r="4" fill="#E11D48" />
                              <circle cx="20" cy="18" r="3.5" fill="#BE123C" />
                              <circle cx="28" cy="27" r="4.5" fill="#E11D48" />
                              <circle cx="24" cy="24" r="3" fill="#FB7185" />
                              <circle cx="16" cy="28" r="3" fill="#BE123C" />
                            </>
                          ) : (
                            <circle cx="22" cy="22" r="13" fill="#9F1239" opacity="0.65" />
                          )}
                        </svg>
                        <div>
                          <p className="font-mono text-xs font-semibold text-slate-200">
                            {well.label}
                          </p>
                          <p
                            className={`text-xs font-medium ${
                              well.clumps ? 'text-rose-400' : 'text-emerald-400'
                            }`}
                          >
                            {well.reason}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Data & Telemetry Tray */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Phenotype Distribution & Comparative Chart */}
        <div className="rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-slate-100">
              Perbandingan Probabilitas Teoritis vs Simulasi Acak (N ={' '}
              <span className="font-mono tabular-nums">{crossResult.sampleSize}</span>)
            </h3>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span>Batang Penuh: Teoritis</span>
              <span>Garis Tipis: Sampel Acak</span>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {crossResult.phenotypeStats.map((stat) => (
              <div key={stat.key}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-200">{stat.label}</span>
                  <div className="font-mono tabular-nums text-slate-300">
                    <span>Teori: {stat.percentage}%</span>
                    <span className="mx-2 text-slate-600">|</span>
                    <span className="text-cyan-400">
                      Sampel: {stat.empiricalPercentage}% ({stat.empiricalCount}/
                      {crossResult.sampleSize})
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 space-y-1">
                  <div className="h-2.5 w-full overflow-hidden rounded-sm bg-[#111827]">
                    <div
                      className={`h-full transition-all duration-200 ${TONE_BAR_COLORS[stat.tone]}`}
                      style={{ width: `${stat.percentage}%` }}
                    />
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#111827]">
                    <div
                      className="h-full bg-cyan-400/80 transition-all duration-200"
                      style={{ width: `${stat.empiricalPercentage}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Genotype Ratio Table */}
        <div className="rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6 lg:col-span-5">
          <h3 className="font-display text-base font-semibold text-slate-100">
            Distribusi Rasio Genotipe F1/F2
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#1E293B] text-slate-400">
                  <th className="pb-2.5 font-medium">Genotipe</th>
                  <th className="pb-2.5 font-medium text-right">Rasio</th>
                  <th className="pb-2.5 font-medium text-right">Teori (%)</th>
                  <th className="pb-2.5 font-medium text-right">Sampel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B] font-mono tabular-nums">
                {crossResult.genotypeStats.map((g) => (
                  <tr key={g.key} className="text-slate-200">
                    <td className="py-2.5 font-semibold">{g.label}</td>
                    <td className="py-2.5 text-right text-slate-400">{g.ratioFraction}</td>
                    <td className="py-2.5 text-right">{g.percentage.toFixed(1)}%</td>
                    <td className="py-2.5 text-right text-cyan-400">
                      {g.empiricalCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
