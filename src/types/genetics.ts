export type AppView = 'home' | 'material' | 'lab' | 'stem-lkpd' | 'quiz' | 'database';

export type CrossingMode =
  | 'mendel-mono-full'
  | 'mendel-mono-incomplete'
  | 'mendel-di'
  | 'blood-abo-rh'
  | 'sex-linked'
  | 'stem-crop';

export type SemanticTone = 'emerald' | 'cyan' | 'amber' | 'rose' | 'slate';

export interface GameteOption {
  id: string;
  label: string;
  alleles: string[];
}

export interface PunnettCell {
  row: number;
  col: number;
  gameteP1: string;
  gameteP2: string;
  genotype: string;
  genotypeDisplay: string;
  phenotype: string;
  phenotypeCode: string;
  tone: SemanticTone;
  detailNote: string;
  sex?: 'Perempuan' | 'Laki-laki';
  bloodGroup?: {
    abo: 'A' | 'B' | 'AB' | 'O';
    rh: '+' | '-';
    antiA: boolean;
    antiB: boolean;
    antiD: boolean;
  };
  cropMetrics?: {
    yieldTonPerHa: number;
    lodgingResistant: boolean;
    isEliteTarget: boolean;
  };
}

export interface DistributionStat {
  key: string;
  label: string;
  count: number;
  percentage: number;
  ratioFraction: string;
  tone: SemanticTone;
  empiricalCount: number;
  empiricalPercentage: number;
}

export interface CrossResult {
  mode: CrossingMode;
  parent1Label: string;
  parent2Label: string;
  parent1Genotype: string;
  parent2Genotype: string;
  gametesP1: string[];
  gametesP2: string[];
  cells: PunnettCell[][];
  totalCells: number;
  genotypeStats: DistributionStat[];
  phenotypeStats: DistributionStat[];
  sampleSize: number;
  empiricalSamples: PunnettCell[];
}

export interface SavedLabRecord {
  id: string;
  timestamp: string;
  modeName: string;
  parent1: string;
  parent2: string;
  sampleSize: number;
  theoreticalSummary: string;
  empiricalSummary: string;
}

export interface LkpdData {
  studentName: string;
  studentClass: string;
  groupName: string;
  records: SavedLabRecord[];
  answers: {
    science: string;
    technology: string;
    engineering: string;
    mathematics: string;
    conclusion: string;
  };
}

export interface StemMissionState {
  completed: boolean;
  generationCount: number;
  bestEliteRatio: number;
  selectedP1Id: string;
  selectedP2Id: string;
  f1CrossDone: boolean;
  f2CrossDone: boolean;
  mathVerified: boolean;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  difficulty: 'Dasar' | 'Aplikasi' | 'HOTS STEM';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SpreadsheetFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface SheetTabInfo {
  sheetId: number;
  title: string;
  rowCount: number;
  columnCount: number;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl?: string;
  sheets: SheetTabInfo[];
}

