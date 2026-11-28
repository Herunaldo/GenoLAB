import {
  CrossingMode,
  CrossResult,
  DistributionStat,
  PunnettCell,
  SemanticTone,
} from '../types/genetics';

export interface ParentPreset {
  id: string;
  genotype: string;
  label: string;
  phenotype: string;
  tone: SemanticTone;
}

export interface ModeConfig {
  id: CrossingMode;
  title: string;
  shortTitle: string;
  organism: string;
  lawNote: string;
  parent1Title: string;
  parent2Title: string;
  parent1Options: ParentPreset[];
  parent2Options: ParentPreset[];
  defaultP1: string;
  defaultP2: string;
}

export const CROSSING_MODES: ModeConfig[] = [
  {
    id: 'mendel-mono-full',
    title: 'Monohibrid Dominan Penuh',
    shortTitle: 'Monohibrid Penuh',
    organism: 'Pisum sativum (Warna Bunga)',
    lawNote: 'Hukum Mendel I (Segregasi Bebas) · Alel U (Ungu) dominan penuh terhadap u (Putih)',
    parent1Title: 'Induk Betina (P1)',
    parent2Title: 'Induk Jantan (P2)',
    defaultP1: 'Uu',
    defaultP2: 'Uu',
    parent1Options: [
      { id: 'UU', genotype: 'UU', label: 'UU', phenotype: 'Bunga Ungu (Homozigot Dominan)', tone: 'emerald' },
      { id: 'Uu', genotype: 'Uu', label: 'Uu', phenotype: 'Bunga Ungu (Heterozigot)', tone: 'amber' },
      { id: 'uu', genotype: 'uu', label: 'uu', phenotype: 'Bunga Putih (Homozigot Resesif)', tone: 'slate' },
    ],
    parent2Options: [
      { id: 'UU', genotype: 'UU', label: 'UU', phenotype: 'Bunga Ungu (Homozigot Dominan)', tone: 'emerald' },
      { id: 'Uu', genotype: 'Uu', label: 'Uu', phenotype: 'Bunga Ungu (Heterozigot)', tone: 'amber' },
      { id: 'uu', genotype: 'uu', label: 'uu', phenotype: 'Bunga Putih (Homozigot Resesif)', tone: 'slate' },
    ],
  },
  {
    id: 'mendel-mono-incomplete',
    title: 'Monohibrid Intermediet',
    shortTitle: 'Intermediet',
    organism: 'Mirabilis jalapa (Bunga Pukul Empat)',
    lawNote: 'Dominansi Tidak Penuh · Heterozigot Mm menghasilkan warna campuran Merah Muda',
    parent1Title: 'Induk Betina (P1)',
    parent2Title: 'Induk Jantan (P2)',
    defaultP1: 'Mm',
    defaultP2: 'Mm',
    parent1Options: [
      { id: 'MM', genotype: 'MM', label: 'MM', phenotype: 'Bunga Merah', tone: 'rose' },
      { id: 'Mm', genotype: 'Mm', label: 'Mm', phenotype: 'Bunga Merah Muda (Intermediet)', tone: 'amber' },
      { id: 'mm', genotype: 'mm', label: 'mm', phenotype: 'Bunga Putih', tone: 'slate' },
    ],
    parent2Options: [
      { id: 'MM', genotype: 'MM', label: 'MM', phenotype: 'Bunga Merah', tone: 'rose' },
      { id: 'Mm', genotype: 'Mm', label: 'Mm', phenotype: 'Bunga Merah Muda (Intermediet)', tone: 'amber' },
      { id: 'mm', genotype: 'mm', label: 'mm', phenotype: 'Bunga Putih', tone: 'slate' },
    ],
  },
  {
    id: 'mendel-di',
    title: 'Dihibrid Hukum Mendel II',
    shortTitle: 'Dihibrid 4×4',
    organism: 'Pisum sativum (Bentuk & Warna Biji)',
    lawNote: 'Hukum Asortasi Bebas · B (Bulat) > b (Kisut), K (Kuning) > k (Hijau)',
    parent1Title: 'Induk 1 (P1)',
    parent2Title: 'Induk 2 (P2)',
    defaultP1: 'BbKk',
    defaultP2: 'BbKk',
    parent1Options: [
      { id: 'BBKK', genotype: 'BBKK', label: 'BBKK', phenotype: 'Bulat Kuning (Galur Murni)', tone: 'emerald' },
      { id: 'BbKk', genotype: 'BbKk', label: 'BbKk', phenotype: 'Bulat Kuning (Dihibrid Heterozigot)', tone: 'amber' },
      { id: 'Bbkk', genotype: 'Bbkk', label: 'Bbkk', phenotype: 'Bulat Hijau', tone: 'cyan' },
      { id: 'bbKk', genotype: 'bbKk', label: 'bbKk', phenotype: 'Kisut Kuning', tone: 'amber' },
      { id: 'bbkk', genotype: 'bbkk', label: 'bbkk', phenotype: 'Kisut Hijau (Resesif Ganda)', tone: 'rose' },
    ],
    parent2Options: [
      { id: 'BBKK', genotype: 'BBKK', label: 'BBKK', phenotype: 'Bulat Kuning (Galur Murni)', tone: 'emerald' },
      { id: 'BbKk', genotype: 'BbKk', label: 'BbKk', phenotype: 'Bulat Kuning (Dihibrid Heterozigot)', tone: 'amber' },
      { id: 'Bbkk', genotype: 'Bbkk', label: 'Bbkk', phenotype: 'Bulat Hijau', tone: 'cyan' },
      { id: 'bbKk', genotype: 'bbKk', label: 'bbKk', phenotype: 'Kisut Kuning', tone: 'amber' },
      { id: 'bbkk', genotype: 'bbkk', label: 'bbkk', phenotype: 'Kisut Hijau (Resesif Ganda)', tone: 'rose' },
    ],
  },
  {
    id: 'blood-abo-rh',
    title: 'Golongan Darah ABO & Rhesus',
    shortTitle: 'Golongan Darah',
    organism: 'Homo sapiens (Alel Ganda & Rhesus)',
    lawNote: 'Alel Iᴬ & Iᴮ kodominan terhadap i; R (Rh+) dominan terhadap r (Rh-)',
    parent1Title: 'Ibu (P1)',
    parent2Title: 'Ayah (P2)',
    defaultP1: 'IAi|Rr',
    defaultP2: 'IBi|Rr',
    parent1Options: [
      { id: 'IAIA|RR', genotype: 'IAIA|RR', label: 'IᴬIᴬ RR', phenotype: 'Golongan A Rh+', tone: 'cyan' },
      { id: 'IAi|Rr', genotype: 'IAi|Rr', label: 'Iᴬi Rr', phenotype: 'Golongan A Rh+ (Pembawa i, r)', tone: 'cyan' },
      { id: 'IBi|Rr', genotype: 'IBi|Rr', label: 'Iᴮi Rr', phenotype: 'Golongan B Rh+ (Pembawa i, r)', tone: 'emerald' },
      { id: 'IAIB|Rr', genotype: 'IAIB|Rr', label: 'IᴬIᴮ Rr', phenotype: 'Golongan AB Rh+', tone: 'amber' },
      { id: 'ii|rr', genotype: 'ii|rr', label: 'ii rr', phenotype: 'Golongan O Rh-', tone: 'rose' },
      { id: 'ii|Rr', genotype: 'ii|Rr', label: 'ii Rr', phenotype: 'Golongan O Rh+', tone: 'slate' },
    ],
    parent2Options: [
      { id: 'IAIA|RR', genotype: 'IAIA|RR', label: 'IᴬIᴬ RR', phenotype: 'Golongan A Rh+', tone: 'cyan' },
      { id: 'IAi|Rr', genotype: 'IAi|Rr', label: 'Iᴬi Rr', phenotype: 'Golongan A Rh+ (Pembawa i, r)', tone: 'cyan' },
      { id: 'IBi|Rr', genotype: 'IBi|Rr', label: 'Iᴮi Rr', phenotype: 'Golongan B Rh+ (Pembawa i, r)', tone: 'emerald' },
      { id: 'IAIB|Rr', genotype: 'IAIB|Rr', label: 'IᴬIᴮ Rr', phenotype: 'Golongan AB Rh+', tone: 'amber' },
      { id: 'ii|rr', genotype: 'ii|rr', label: 'ii rr', phenotype: 'Golongan O Rh-', tone: 'rose' },
      { id: 'ii|Rr', genotype: 'ii|Rr', label: 'ii Rr', phenotype: 'Golongan O Rh+', tone: 'slate' },
    ],
  },
  {
    id: 'sex-linked',
    title: 'Terpaut Kromosom Kelamin (X)',
    shortTitle: 'Terpaut Kromosom X',
    organism: 'Homo sapiens (Buta Warna & Hemofilia)',
    lawNote: 'Pewarisan sifat resesif pada kromosom X · Laki-laki hanya memiliki satu kromosom X',
    parent1Title: 'Ibu (XX)',
    parent2Title: 'Ayah (XY)',
    defaultP1: 'XBXb',
    defaultP2: 'XBY',
    parent1Options: [
      { id: 'XBXB', genotype: 'XBXB', label: 'XᴮXᴮ', phenotype: 'Perempuan Normal (Buta Warna)', tone: 'emerald' },
      { id: 'XBXb', genotype: 'XBXb', label: 'XᴮXᵇ', phenotype: 'Perempuan Normal Carrier (Buta Warna)', tone: 'amber' },
      { id: 'XbXb', genotype: 'XbXb', label: 'XᵇXᵇ', phenotype: 'Perempuan Buta Warna', tone: 'rose' },
      { id: 'XHXH', genotype: 'XHXH', label: 'XᴴXᴴ', phenotype: 'Perempuan Normal (Hemofilia)', tone: 'emerald' },
      { id: 'XHXh', genotype: 'XHXh', label: 'XᴴXʰ', phenotype: 'Perempuan Normal Carrier (Hemofilia)', tone: 'amber' },
      { id: 'XhXh', genotype: 'XhXh', label: 'XʰXʰ', phenotype: 'Perempuan Hemofilia', tone: 'rose' },
    ],
    parent2Options: [
      { id: 'XBY', genotype: 'XBY', label: 'XᴮY', phenotype: 'Laki-laki Normal (Buta Warna)', tone: 'emerald' },
      { id: 'XbY', genotype: 'XbY', label: 'XᵇY', phenotype: 'Laki-laki Buta Warna', tone: 'rose' },
      { id: 'XHY', genotype: 'XHY', label: 'XᴴY', phenotype: 'Laki-laki Normal (Hemofilia)', tone: 'emerald' },
      { id: 'XhY', genotype: 'XhY', label: 'XʰY', phenotype: 'Laki-laki Hemofilia', tone: 'rose' },
    ],
  },
  {
    id: 'stem-crop',
    title: 'Pemuliaan Padi Unggul STEM',
    shortTitle: 'Pemuliaan STEM',
    organism: 'Oryza sativa (Padi Hibrida Unggul)',
    lawNote: 'Target Rekayasa: Batang Pendek Tahan Rebah (pp) & Bulir Lebat (B_)',
    parent1Title: 'Galur Induk 1 (P1)',
    parent2Title: 'Galur Induk 2 (P2)',
    defaultP1: 'PpBb',
    defaultP2: 'PpBb',
    parent1Options: [
      { id: 'PPbb', genotype: 'PPbb', label: 'PPbb', phenotype: 'Tinggi Rentan Rebah · Bulir Jarang', tone: 'slate' },
      { id: 'ppbb', genotype: 'ppbb', label: 'ppbb', phenotype: 'Pendek Tahan Rebah · Bulir Jarang', tone: 'cyan' },
      { id: 'PPBB', genotype: 'PPBB', label: 'PPBB', phenotype: 'Tinggi Rentan Rebah · Bulir Lebat', tone: 'amber' },
      { id: 'PpBb', genotype: 'PpBb', label: 'PpBb', phenotype: 'Tinggi Rentan Rebah · Bulir Lebat (F1)', tone: 'amber' },
      { id: 'ppBB', genotype: 'ppBB', label: 'ppBB', phenotype: 'Pendek Tahan Rebah · Bulir Lebat (Unggul)', tone: 'emerald' },
    ],
    parent2Options: [
      { id: 'PPbb', genotype: 'PPbb', label: 'PPbb', phenotype: 'Tinggi Rentan Rebah · Bulir Jarang', tone: 'slate' },
      { id: 'ppbb', genotype: 'ppbb', label: 'ppbb', phenotype: 'Pendek Tahan Rebah · Bulir Jarang', tone: 'cyan' },
      { id: 'PPBB', genotype: 'PPBB', label: 'PPBB', phenotype: 'Tinggi Rentan Rebah · Bulir Lebat', tone: 'amber' },
      { id: 'PpBb', genotype: 'PpBb', label: 'PpBb', phenotype: 'Tinggi Rentan Rebah · Bulir Lebat (F1)', tone: 'amber' },
      { id: 'ppBB', genotype: 'ppBB', label: 'ppBB', phenotype: 'Pendek Tahan Rebah · Bulir Lebat (Unggul)', tone: 'emerald' },
    ],
  },
];

function unique<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

function sortAllelePair(a: string, b: string): string {
  if (a === b) return `${a}${b}`;
  const isAUpper = a === a.toUpperCase();
  const isBUpper = b === b.toUpperCase();
  if (isAUpper && !isBUpper) return `${a}${b}`;
  if (!isAUpper && isBUpper) return `${b}${a}`;
  return a < b ? `${a}${b}` : `${b}${a}`;
}

function parseAboAlleles(aboRaw: string): [string, string] {
  const tokens: string[] = [];
  for (let i = 0; i < aboRaw.length; i++) {
    if (aboRaw[i] === 'I' && (aboRaw[i + 1] === 'A' || aboRaw[i + 1] === 'B')) {
      tokens.push(`I${aboRaw[i + 1]}`);
      i++;
    } else if (aboRaw[i] === 'i') {
      tokens.push('i');
    }
  }
  return [tokens[0] ?? 'i', tokens[1] ?? 'i'];
}

function formatAboPretty(a: string): string {
  if (a === 'IA') return 'Iᴬ';
  if (a === 'IB') return 'Iᴮ';
  return a;
}

function formatSexPretty(token: string): string {
  if (token === 'XB') return 'Xᴮ';
  if (token === 'Xb') return 'Xᵇ';
  if (token === 'XH') return 'Xᴴ';
  if (token === 'Xh') return 'Xʰ';
  return token;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function buildDistribution(
  allCells: PunnettCell[],
  empirical: PunnettCell[],
  keyExtractor: (c: PunnettCell) => { key: string; label: string; tone: SemanticTone }
): DistributionStat[] {
  const map = new Map<
    string,
    { label: string; count: number; empCount: number; tone: SemanticTone }
  >();

  for (const cell of allCells) {
    const info = keyExtractor(cell);
    const existing = map.get(info.key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(info.key, { label: info.label, count: 1, empCount: 0, tone: info.tone });
    }
  }

  for (const emp of empirical) {
    const info = keyExtractor(emp);
    const existing = map.get(info.key);
    if (existing) {
      existing.empCount += 1;
    }
  }

  const total = allCells.length || 1;
  const empTotal = empirical.length || 1;

  const counts = Array.from(map.values()).map((v) => v.count);
  const divisor = counts.reduce((acc, c) => gcd(acc, c), counts[0] || 1);

  return Array.from(map.entries())
    .map(([key, val]) => ({
      key,
      label: val.label,
      count: val.count,
      percentage: Number(((val.count / total) * 100).toFixed(2)),
      ratioFraction: `${val.count / divisor}`,
      tone: val.tone,
      empiricalCount: val.empCount,
      empiricalPercentage: Number(((val.empCount / empTotal) * 100).toFixed(2)),
    }))
    .sort((a, b) => b.count - a.count);
}

export function runGeneticsCross(
  mode: CrossingMode,
  p1Genotype: string,
  p2Genotype: string,
  sampleSize: number = 100
): CrossResult {
  const config = CROSSING_MODES.find((m) => m.id === mode) ?? CROSSING_MODES[0];
  const p1Info = config.parent1Options.find((o) => o.genotype === p1Genotype) ?? config.parent1Options[0];
  const p2Info = config.parent2Options.find((o) => o.genotype === p2Genotype) ?? config.parent2Options[0];

  let gametesP1: string[] = [];
  let gametesP2: string[] = [];
  let cells: PunnettCell[][] = [];

  if (mode === 'mendel-mono-full' || mode === 'mendel-mono-incomplete') {
    gametesP1 = unique([p1Info.genotype[0], p1Info.genotype[1]]);
    gametesP2 = unique([p2Info.genotype[0], p2Info.genotype[1]]);

    cells = gametesP1.map((g1, r) =>
      gametesP2.map((g2, c) => {
        const geno = sortAllelePair(g1, g2);
        let phenotype = '';
        let tone: SemanticTone = 'slate';
        let detailNote = '';

        if (mode === 'mendel-mono-full') {
          const hasDom = geno.includes('U');
          phenotype = hasDom ? 'Bunga Ungu' : 'Bunga Putih';
          tone = geno === 'UU' ? 'emerald' : geno === 'Uu' ? 'amber' : 'slate';
          detailNote =
            geno === 'UU'
              ? 'Homozigot Dominan · Ekspresi pigmen antosianin ungu penuh'
              : geno === 'Uu'
              ? 'Heterozigot · Alel U menutupi ekspresi alel u (fenotipe Ungu)'
              : 'Homozigot Resesif · Tidak ada alel U, fenotipe Putih';
        } else {
          if (geno === 'MM') {
            phenotype = 'Bunga Merah';
            tone = 'rose';
            detailNote = 'Homozigot MM · Pigmen merah penuh terbentuk';
          } else if (geno === 'Mm') {
            phenotype = 'Bunga Merah Muda';
            tone = 'amber';
            detailNote = 'Heterozigot Intermediet · Campuran ekspresi M dan m';
          } else {
            phenotype = 'Bunga Putih';
            tone = 'slate';
            detailNote = 'Homozigot mm · Tanpa pigmen merah';
          }
        }

        return {
          row: r,
          col: c,
          gameteP1: g1,
          gameteP2: g2,
          genotype: geno,
          genotypeDisplay: geno,
          phenotype,
          phenotypeCode: phenotype,
          tone,
          detailNote,
        };
      })
    );
  } else if (mode === 'mendel-di' || mode === 'stem-crop') {
    const getDiGametes = (geno: string): string[] => {
      const a1 = unique([geno[0], geno[1]]);
      const a2 = unique([geno[2], geno[3]]);
      const res: string[] = [];
      for (const x of a1) {
        for (const y of a2) {
          res.push(`${x}${y}`);
        }
      }
      return res;
    };

    gametesP1 = getDiGametes(p1Info.genotype);
    gametesP2 = getDiGametes(p2Info.genotype);

    cells = gametesP1.map((g1, r) =>
      gametesP2.map((g2, c) => {
        const pair1 = sortAllelePair(g1[0], g2[0]);
        const pair2 = sortAllelePair(g1[1], g2[1]);
        const geno = `${pair1}${pair2}`;

        if (mode === 'mendel-di') {
          const isRound = pair1.includes('B');
          const isYellow = pair2.includes('K');
          const phenotype = `${isRound ? 'Bulat' : 'Kisut'} ${isYellow ? 'Kuning' : 'Hijau'}`;
          const tone: SemanticTone =
            isRound && isYellow
              ? 'emerald'
              : isRound && !isYellow
              ? 'cyan'
              : !isRound && isYellow
              ? 'amber'
              : 'rose';
          return {
            row: r,
            col: c,
            gameteP1: g1,
            gameteP2: g2,
            genotype: geno,
            genotypeDisplay: geno,
            phenotype,
            phenotypeCode: phenotype,
            tone,
            detailNote: `${isRound ? 'B_ (Bulat)' : 'bb (Kisut)'} + ${isYellow ? 'K_ (Kuning)' : 'kk (Hijau)'}`,
          };
        } else {
          const isTall = pair1.includes('P');
          const isDense = pair2.includes('B');
          const lodgingResistant = !isTall;
          const isEliteTarget = lodgingResistant && isDense;
          const phenotype = `${isTall ? 'Tinggi Rentan' : 'Pendek Kokoh'} · ${
            isDense ? 'Bulir Lebat' : 'Bulir Jarang'
          }`;
          const yieldTonPerHa = isEliteTarget ? 8.6 : isDense ? 6.4 : lodgingResistant ? 5.2 : 4.1;
          const tone: SemanticTone = isEliteTarget
            ? 'emerald'
            : isDense
            ? 'amber'
            : lodgingResistant
            ? 'cyan'
            : 'slate';
          return {
            row: r,
            col: c,
            gameteP1: g1,
            gameteP2: g2,
            genotype: geno,
            genotypeDisplay: geno,
            phenotype,
            phenotypeCode: isEliteTarget ? 'Unggul (Pendek + Bulir Lebat)' : phenotype,
            tone,
            detailNote: isEliteTarget
              ? 'Target STEM Tercapai: Batang pendek tahan rebah (pp) & bulir lebat (B_), potensi 8,6 ton/ha'
              : `Estimasi produktivitas varietas: ${yieldTonPerHa.toFixed(1)} ton/ha`,
            cropMetrics: {
              yieldTonPerHa,
              lodgingResistant,
              isEliteTarget,
            },
          };
        }
      })
    );
  } else if (mode === 'blood-abo-rh') {
    const getBloodGametes = (geno: string) => {
      const [aboStr, rhStr] = geno.split('|');
      const [a1, a2] = parseAboAlleles(aboStr);
      const aboUnique = unique([a1, a2]);
      const rhUnique = unique([rhStr[0], rhStr[1]]);
      const res: { raw: string; display: string; abo: string; rh: string }[] = [];
      for (const a of aboUnique) {
        for (const r of rhUnique) {
          res.push({
            raw: `${a}|${r}`,
            display: `${formatAboPretty(a)} ${r}`,
            abo: a,
            rh: r,
          });
        }
      }
      return res;
    };

    const g1List = getBloodGametes(p1Info.genotype);
    const g2List = getBloodGametes(p2Info.genotype);
    gametesP1 = g1List.map((g) => g.display);
    gametesP2 = g2List.map((g) => g.display);

    const aboOrder = (x: string, y: string) => {
      const rank = (t: string) => (t === 'IA' ? 1 : t === 'IB' ? 2 : 3);
      return rank(x) <= rank(y) ? [x, y] : [y, x];
    };

    cells = g1List.map((g1, r) =>
      g2List.map((g2, c) => {
        const [aFirst, aSecond] = aboOrder(g1.abo, g2.abo);
        const rhPair = sortAllelePair(g1.rh, g2.rh);
        const genoRaw = `${aFirst}${aSecond}|${rhPair}`;
        const genoPretty = `${formatAboPretty(aFirst)}${formatAboPretty(aSecond)} ${rhPair}`;

        let aboGroup: 'A' | 'B' | 'AB' | 'O' = 'O';
        if (aFirst === 'IA' && aSecond === 'IB') aboGroup = 'AB';
        else if (aFirst === 'IA') aboGroup = 'A';
        else if (aFirst === 'IB') aboGroup = 'B';
        else aboGroup = 'O';

        const rhGroup: '+' | '-' = rhPair.includes('R') ? '+' : '-';
        const phenotype = `Golongan ${aboGroup} Rh${rhGroup}`;
        const tone: SemanticTone =
          aboGroup === 'A' ? 'cyan' : aboGroup === 'B' ? 'emerald' : aboGroup === 'AB' ? 'amber' : 'rose';

        const antiA = aboGroup === 'A' || aboGroup === 'AB';
        const antiB = aboGroup === 'B' || aboGroup === 'AB';
        const antiD = rhGroup === '+';

        return {
          row: r,
          col: c,
          gameteP1: g1.display,
          gameteP2: g2.display,
          genotype: genoRaw,
          genotypeDisplay: genoPretty,
          phenotype,
          phenotypeCode: phenotype,
          tone,
          detailNote: `Antigen eritrosit: ${
            antiA && antiB ? 'A & B' : antiA ? 'A' : antiB ? 'B' : 'Tidak ada'
          } · Faktor Rhesus: ${antiD ? 'Positif (Antigen D)' : 'Negatif'}`,
          bloodGroup: {
            abo: aboGroup,
            rh: rhGroup,
            antiA,
            antiB,
            antiD,
          },
        };
      })
    );
  } else if (mode === 'sex-linked') {
    const parseSexAlleles = (g: string): [string, string] => {
      const tokens: string[] = [];
      for (let i = 0; i < g.length; i++) {
        if (g[i] === 'X') {
          tokens.push(`X${g[i + 1] ?? ''}`);
          i++;
        } else if (g[i] === 'Y') {
          tokens.push('Y');
        }
      }
      return [tokens[0] ?? 'XB', tokens[1] ?? 'Y'];
    };

    const g1Tokens = unique(parseSexAlleles(p1Info.genotype));
    const g2Tokens = unique(parseSexAlleles(p2Info.genotype));

    gametesP1 = g1Tokens.map(formatSexPretty);
    gametesP2 = g2Tokens.map(formatSexPretty);

    // Determine trait type (Color Blindness vs Hemophilia)
    const isHemophilia =
      p1Info.genotype.includes('H') ||
      p1Info.genotype.includes('h') ||
      p2Info.genotype.includes('H') ||
      p2Info.genotype.includes('h');
    const traitName = isHemophilia ? 'Hemofilia' : 'Buta Warna';

    const normalizeToken = (t: string) => {
      if (t === 'Y') return 'Y';
      const suffix = t[1];
      const isDom = suffix === suffix.toUpperCase();
      if (isHemophilia) return isDom ? 'XH' : 'Xh';
      return isDom ? 'XB' : 'Xb';
    };

    cells = g1Tokens.map((raw1, r) =>
      g2Tokens.map((raw2, c) => {
        const t1 = normalizeToken(raw1);
        const t2 = normalizeToken(raw2);

        const isMale = t1 === 'Y' || t2 === 'Y';
        let first = t1;
        let second = t2;

        if (isMale) {
          first = t1 === 'Y' ? t2 : t1;
          second = 'Y';
        } else {
          const dom1 = first[1] === first[1].toUpperCase();
          const dom2 = second[1] === second[1].toUpperCase();
          if (!dom1 && dom2) {
            [first, second] = [second, first];
          }
        }

        const genoRaw = `${first}${second}`;
        const genoPretty = `${formatSexPretty(first)}${formatSexPretty(second)}`;
        const sex: 'Perempuan' | 'Laki-laki' = isMale ? 'Laki-laki' : 'Perempuan';

        let status = '';
        let tone: SemanticTone = 'emerald';
        let detailNote = '';

        if (isMale) {
          const affected = first[1] === first[1].toLowerCase();
          status = affected ? `Laki-laki ${traitName}` : 'Laki-laki Normal';
          tone = affected ? 'rose' : 'emerald';
          detailNote = affected
            ? `Kromosom X tunggal membawa alel resesif sehingga sifat ${traitName} terekspresi.`
            : 'Kromosom X membawa alel dominan normal.';
        } else {
          const domCount =
            (first[1] === first[1].toUpperCase() ? 1 : 0) +
            (second[1] === second[1].toUpperCase() ? 1 : 0);
          if (domCount === 2) {
            status = 'Perempuan Normal';
            tone = 'emerald';
            detailNote = 'Kedua kromosom X membawa alel dominan normal.';
          } else if (domCount === 1) {
            status = `Perempuan Normal (Carrier)`;
            tone = 'amber';
            detailNote = `Fenotipe normal, namun membawa 1 alel resesif ${traitName} yang dapat diwariskan.`;
          } else {
            status = `Perempuan ${traitName}`;
            tone = 'rose';
            detailNote = `Kedua kromosom X membawa alel resesif ${traitName}.`;
          }
        }

        return {
          row: r,
          col: c,
          gameteP1: formatSexPretty(t1),
          gameteP2: formatSexPretty(t2),
          genotype: genoRaw,
          genotypeDisplay: genoPretty,
          phenotype: status,
          phenotypeCode: status,
          tone,
          detailNote,
          sex,
        };
      })
    );
  }

  const flatCells = cells.flat();
  const empiricalSamples: PunnettCell[] = [];
  for (let i = 0; i < sampleSize; i++) {
    const pick = flatCells[Math.floor(Math.random() * flatCells.length)];
    empiricalSamples.push(pick);
  }

  const genotypeStats = buildDistribution(flatCells, empiricalSamples, (c) => ({
    key: c.genotypeDisplay,
    label: c.genotypeDisplay,
    tone: c.tone,
  }));

  const phenotypeStats = buildDistribution(flatCells, empiricalSamples, (c) => ({
    key: c.phenotypeCode,
    label: c.phenotypeCode,
    tone: c.tone,
  }));

  return {
    mode,
    parent1Label: p1Info.phenotype,
    parent2Label: p2Info.phenotype,
    parent1Genotype: p1Info.label,
    parent2Genotype: p2Info.label,
    gametesP1,
    gametesP2,
    cells,
    totalCells: flatCells.length,
    genotypeStats,
    phenotypeStats,
    sampleSize,
    empiricalSamples,
  };
}
