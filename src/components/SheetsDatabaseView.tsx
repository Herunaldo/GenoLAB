import { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Database,
  ExternalLink,
  FileSpreadsheet,
  FolderPlus,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  appendRowsToSheet,
  buildStudentSummaryRow,
  createDatabaseSpreadsheet,
  deleteSheetRow,
  getSpreadsheetMetadata,
  initializeGenoLabTabs,
  LAB_LOG_TAB_NAME,
  listUserSpreadsheets,
  readSheetRows,
  STUDENT_TAB_NAME,
  updateSheetRow,
} from '../services/sheetsDatabase';
import {
  LkpdData,
  SpreadsheetFile,
  SpreadsheetMetadata,
  StemMissionState,
} from '../types/genetics';
import { ConfirmActionModal } from './ConfirmActionModal';
import { GoogleSignInButton } from './GoogleSignInButton';

interface SheetsDatabaseViewProps {
  user: User | null;
  accessToken: string | null;
  authError: string | null;
  isLoggingIn: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  lkpd: LkpdData;
  onUpdateLkpd: (next: LkpdData) => void;
  exploredNodesCount: number;
  totalNodesCount: number;
  mission: StemMissionState;
  bestQuizScore: number | null;
  selectedSpreadsheetId: string;
  onSelectSpreadsheetId: (id: string) => void;
}

interface PendingAction {
  title: string;
  description: string;
  details: string[];
  confirmLabel: string;
  tone: 'cyan' | 'rose';
  execute: () => Promise<void>;
}

export function SheetsDatabaseView({
  user,
  accessToken,
  authError,
  isLoggingIn,
  onSignIn,
  onSignOut,
  lkpd,
  onUpdateLkpd,
  exploredNodesCount,
  totalNodesCount,
  mission,
  bestQuizScore,
  selectedSpreadsheetId,
  onSelectSpreadsheetId,
}: SheetsDatabaseViewProps) {
  const [files, setFiles] = useState<SpreadsheetFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [metadata, setMetadata] = useState<SpreadsheetMetadata | null>(null);
  const [activeTabTitle, setActiveTabTitle] = useState<string>('');
  const [rows, setRows] = useState<string[][]>([]);
  const [loadingRows, setLoadingRows] = useState(false);

  const [newSheetTitle, setNewSheetTitle] = useState(
    'Database GenoLab STEM Kelas 9'
  );
  const [manualIdInput, setManualIdInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Manual student entry form
  const [manualName, setManualName] = useState('');
  const [manualClass, setManualClass] = useState('IX-A');
  const [manualGroup, setManualGroup] = useState('');
  const [manualScore, setManualScore] = useState('85');
  const [manualNote, setManualNote] = useState('');

  // Row editing state (1-based sheet row number)
  const [editingRowIndex, setEditingRowIndex] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<string[]>([]);

  // Feedback & confirmation modal
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null
  );
  const [isMutating, setIsMutating] = useState(false);

  const loadFilesList = useCallback(async () => {
    if (!accessToken) return;
    setLoadingFiles(true);
    try {
      const list = await listUserSpreadsheets(accessToken);
      setFiles(list);
      if (!selectedSpreadsheetId && list.length > 0) {
        onSelectSpreadsheetId(list[0].id);
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Gagal memuat daftar Google Sheets dari Drive.',
      });
    } finally {
      setLoadingFiles(false);
    }
  }, [accessToken, selectedSpreadsheetId, onSelectSpreadsheetId]);

  const loadSpreadsheetData = useCallback(
    async (spreadsheetId: string, preferredTab?: string) => {
      if (!accessToken || !spreadsheetId) return;
      setLoadingRows(true);
      try {
        const meta = await getSpreadsheetMetadata(accessToken, spreadsheetId);
        setMetadata(meta);
        const targetTab =
          preferredTab && meta.sheets.some((s) => s.title === preferredTab)
            ? preferredTab
            : meta.sheets.some((s) => s.title === STUDENT_TAB_NAME)
            ? STUDENT_TAB_NAME
            : meta.sheets[0]?.title ?? '';
        setActiveTabTitle(targetTab);
        if (targetTab) {
          const values = await readSheetRows(accessToken, spreadsheetId, targetTab);
          setRows(values);
        } else {
          setRows([]);
        }
      } catch (err) {
        setStatusMessage({
          type: 'error',
          text:
            err instanceof Error
              ? err.message
              : 'Gagal membaca isi spreadsheet.',
        });
      } finally {
        setLoadingRows(false);
      }
    },
    [accessToken]
  );

  useEffect(() => {
    if (accessToken) {
      void loadFilesList();
    } else {
      setFiles([]);
      setMetadata(null);
      setRows([]);
    }
  }, [accessToken, loadFilesList]);

  useEffect(() => {
    if (accessToken && selectedSpreadsheetId) {
      void loadSpreadsheetData(selectedSpreadsheetId, activeTabTitle);
    }
    // Only re-fetch when spreadsheet changes or token becomes available
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken, selectedSpreadsheetId]);

  const handleSelectTab = async (tabTitle: string) => {
    if (!accessToken || !metadata) return;
    setActiveTabTitle(tabTitle);
    setEditingRowIndex(null);
    setLoadingRows(true);
    try {
      const values = await readSheetRows(
        accessToken,
        metadata.spreadsheetId,
        tabTitle
      );
      setRows(values);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal membaca tab sheet.',
      });
    } finally {
      setLoadingRows(false);
    }
  };

  const handleExtractAndLoadId = () => {
    const trimmed = manualIdInput.trim();
    if (!trimmed) return;
    const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    const id = match ? match[1] : trimmed;
    onSelectSpreadsheetId(id);
    setManualIdInput('');
  };

  const executeConfirmedAction = async () => {
    if (!pendingAction) return;
    setIsMutating(true);
    setStatusMessage(null);
    try {
      await pendingAction.execute();
      setPendingAction(null);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Operasi Google Sheets gagal dijalankan.',
      });
      setPendingAction(null);
    } finally {
      setIsMutating(false);
    }
  };

  const hasGenoLabTabs = Boolean(
    metadata?.sheets.some((s) => s.title === STUDENT_TAB_NAME)
  );

  const headers = rows[0] ?? [];
  const dataRows = useMemo(() => rows.slice(1), [rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dataRows
      .map((row, idx) => ({ row, sheetRowNumber: idx + 2, zeroIndex: idx + 1 }))
      .filter(({ row }) => {
        if (!q) return true;
        return row.some((cell) => cell.toLowerCase().includes(q));
      });
  }, [dataRows, searchQuery]);

  // Compute live score average if a score column exists
  const liveScoreMetrics = useMemo(() => {
    const scoreColIdx = headers.findIndex(
      (h) =>
        h.toLowerCase().includes('skor') || h.toLowerCase().includes('nilai')
    );
    if (scoreColIdx === -1 || dataRows.length === 0) {
      return { avgScore: null as number | null, totalRecords: dataRows.length };
    }
    const nums = dataRows
      .map((r) => Number(String(r[scoreColIdx] ?? '').replace(',', '.')))
      .filter((n) => !Number.isNaN(n));
    const avg =
      nums.length > 0
        ? Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10
        : null;
    return { avgScore: avg, totalRecords: dataRows.length };
  }, [headers, dataRows]);

  // Mutations wrapped with explicit confirmation dialog
  const requestCreateSpreadsheet = () => {
    if (!accessToken) return;
    const title = newSheetTitle.trim() || 'Database GenoLab STEM Kelas 9';
    setPendingAction({
      title: 'Buat Spreadsheet Database Baru?',
      description:
        'Tindakan ini akan membuat file Google Sheets baru di Google Drive Anda dengan tab Rekap_Nilai_Siswa dan Log_Eksperimen_Lab.',
      details: [
        `Nama File Baru: ${title}`,
        `Tab 1: ${STUDENT_TAB_NAME}`,
        `Tab 2: ${LAB_LOG_TAB_NAME}`,
      ],
      confirmLabel: 'Konfirmasi & Buat Spreadsheet',
      tone: 'cyan',
      execute: async () => {
        const created = await createDatabaseSpreadsheet(accessToken, title);
        await loadFilesList();
        onSelectSpreadsheetId(created.spreadsheetId);
        setMetadata(created);
        setActiveTabTitle(STUDENT_TAB_NAME);
        const freshRows = await readSheetRows(
          accessToken,
          created.spreadsheetId,
          STUDENT_TAB_NAME
        );
        setRows(freshRows);
        setStatusMessage({
          type: 'success',
          text: `Spreadsheet "${created.title}" berhasil dibuat dan terhubung sebagai database.`,
        });
      },
    });
  };

  const requestInitGenoLabTabs = () => {
    if (!accessToken || !metadata) return;
    setPendingAction({
      title: 'Tambahkan Tab Database GenoLab?',
      description: `Spreadsheet "${metadata.title}" belum memiliki tab standar GenoLab. Tambahkan tab dan kolom header secara otomatis?`,
      details: [
        `Spreadsheet: ${metadata.title}`,
        `Tab yang disiapkan: ${STUDENT_TAB_NAME}, ${LAB_LOG_TAB_NAME}`,
      ],
      confirmLabel: 'Konfirmasi & Siapkan Tab',
      tone: 'cyan',
      execute: async () => {
        const updatedMeta = await initializeGenoLabTabs(accessToken, metadata);
        setMetadata(updatedMeta);
        setActiveTabTitle(STUDENT_TAB_NAME);
        const freshRows = await readSheetRows(
          accessToken,
          updatedMeta.spreadsheetId,
          STUDENT_TAB_NAME
        );
        setRows(freshRows);
        setStatusMessage({
          type: 'success',
          text: `Tab database GenoLab siap digunakan di "${updatedMeta.title}".`,
        });
      },
    });
  };

  const requestSyncCurrentStudent = () => {
    if (!accessToken || !metadata) return;
    const targetTab = hasGenoLabTabs ? STUDENT_TAB_NAME : activeTabTitle;
    if (!targetTab) return;

    const studentRow = buildStudentSummaryRow({
      lkpd,
      exploredNodesCount,
      totalNodesCount,
      mission,
      bestQuizScore,
    });

    const labRows = lkpd.records.map((rec) => [
      rec.timestamp,
      lkpd.studentName.trim() || 'Siswa Tanpa Nama',
      lkpd.studentClass.trim() || 'IX',
      rec.modeName,
      rec.parent1,
      rec.parent2,
      rec.sampleSize,
      rec.theoreticalSummary,
      rec.empiricalSummary,
    ]);

    const hasLabTab = metadata.sheets.some((s) => s.title === LAB_LOG_TAB_NAME);

    setPendingAction({
      title: 'Simpan Data & Nilai Siswa ke Google Sheets?',
      description: `Data nilai kuis, progres materi, misi STEM, dan catatan LKPD akan ditambahkan ke spreadsheet "${metadata.title}".`,
      details: [
        `Tab Nilai: ${targetTab} (+1 baris untuk ${studentRow[2]})`,
        `Skor Kuis: ${studentRow[7]}% (${studentRow[8]})`,
        hasLabTab && labRows.length > 0
          ? `Tab Log Lab: ${LAB_LOG_TAB_NAME} (+${labRows.length} baris percobaan)`
          : `Jumlah Data Lab LKPD: ${lkpd.records.length} catatan`,
      ],
      confirmLabel: 'Konfirmasi & Simpan ke Sheets',
      tone: 'cyan',
      execute: async () => {
        await appendRowsToSheet(
          accessToken,
          metadata.spreadsheetId,
          targetTab,
          [studentRow]
        );
        if (hasLabTab && labRows.length > 0) {
          await appendRowsToSheet(
            accessToken,
            metadata.spreadsheetId,
            LAB_LOG_TAB_NAME,
            labRows
          );
        }
        await handleSelectTab(targetTab);
        setStatusMessage({
          type: 'success',
          text: `Data siswa "${studentRow[2]}" berhasil disimpan ke Google Sheets.`,
        });
      },
    });
  };

  const requestAddManualRow = () => {
    if (!accessToken || !metadata || !activeTabTitle) return;
    if (!manualName.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Masukkan nama siswa sebelum menambahkan baris baru.',
      });
      return;
    }

    const scoreNum = Number(manualScore) || 0;
    const predikat =
      scoreNum >= 85
        ? 'Sangat Kompeten'
        : scoreNum >= 70
        ? 'Tuntas'
        : 'Perlu Penguatan';

    const rowValues: (string | number)[] =
      activeTabTitle === STUDENT_TAB_NAME
        ? [
            `GL-${Date.now().toString().slice(-6)}`,
            new Date().toLocaleString('id-ID'),
            manualName.trim(),
            manualClass.trim() || 'IX',
            manualGroup.trim() || '-',
            `${exploredNodesCount}/${totalNodesCount}`,
            mission.completed ? 'Selesai' : 'Aktif',
            scoreNum,
            predikat,
            lkpd.records.length,
            manualNote.trim() || '-',
          ]
        : [
            new Date().toLocaleString('id-ID'),
            manualName.trim(),
            manualClass.trim() || 'IX',
            scoreNum,
            manualNote.trim() || '-',
          ];

    setPendingAction({
      title: 'Tambahkan Data Siswa Baru ke Spreadsheet?',
      description: `Baris data baru akan ditambahkan ke tab "${activeTabTitle}" pada spreadsheet "${metadata.title}".`,
      details: [
        `Nama Siswa: ${manualName.trim()}`,
        `Kelas: ${manualClass.trim() || 'IX'}`,
        `Nilai / Skor: ${scoreNum}`,
      ],
      confirmLabel: 'Konfirmasi & Tambah Baris',
      tone: 'cyan',
      execute: async () => {
        await appendRowsToSheet(
          accessToken,
          metadata.spreadsheetId,
          activeTabTitle,
          [rowValues]
        );
        setManualName('');
        setManualNote('');
        await handleSelectTab(activeTabTitle);
        setStatusMessage({
          type: 'success',
          text: `Data untuk "${manualName.trim()}" berhasil ditambahkan ke tab ${activeTabTitle}.`,
        });
      },
    });
  };

  const requestSaveEditedRow = () => {
    if (!accessToken || !metadata || !activeTabTitle || editingRowIndex === null)
      return;
    const rowNumber = editingRowIndex;
    const nextValues = [...editDraft];

    setPendingAction({
      title: `Perbarui Baris #${rowNumber} di Google Sheets?`,
      description: `Perubahan akan menimpa isi baris ${rowNumber} pada tab "${activeTabTitle}" di spreadsheet "${metadata.title}".`,
      details: [
        `Tab Target: ${activeTabTitle}`,
        `Isi Baru: ${nextValues.slice(0, 6).join(' · ')}`,
      ],
      confirmLabel: 'Konfirmasi & Perbarui Baris',
      tone: 'cyan',
      execute: async () => {
        await updateSheetRow(
          accessToken,
          metadata.spreadsheetId,
          activeTabTitle,
          rowNumber,
          nextValues
        );
        setEditingRowIndex(null);
        await handleSelectTab(activeTabTitle);
        setStatusMessage({
          type: 'success',
          text: `Baris #${rowNumber} pada tab "${activeTabTitle}" berhasil diperbarui.`,
        });
      },
    });
  };

  const requestDeleteRow = (sheetRowNumber: number, zeroIndex: number, preview: string) => {
    if (!accessToken || !metadata || !activeTabTitle) return;
    const tabMeta = metadata.sheets.find((s) => s.title === activeTabTitle);
    if (!tabMeta) return;

    setPendingAction({
      title: `Hapus Baris #${sheetRowNumber} dari Google Sheets?`,
      description: `Tindakan ini akan menghapus baris secara permanen dari tab "${activeTabTitle}" di spreadsheet "${metadata.title}".`,
      details: [`Baris #${sheetRowNumber}: ${preview}`],
      confirmLabel: 'Konfirmasi & Hapus Baris',
      tone: 'rose',
      execute: async () => {
        await deleteSheetRow(
          accessToken,
          metadata.spreadsheetId,
          tabMeta.sheetId,
          zeroIndex
        );
        await handleSelectTab(activeTabTitle);
        setStatusMessage({
          type: 'success',
          text: `Baris #${sheetRowNumber} berhasil dihapus dari "${activeTabTitle}".`,
        });
      },
    });
  };

  // Auth Gate View
  if (!accessToken) {
    return (
      <main className="mx-auto max-w-[1040px] px-6 py-12 lg:px-10">
        <div className="rounded-2xl border border-[#1E293B] bg-[#0B0E17] p-8 lg:p-10">
          <div className="flex items-center gap-3 text-cyan-400">
            <Database className="h-5 w-5" />
            <span className="text-xs font-semibold">
              Integrasi Google Drive & Google Sheets
            </span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
            Hubungkan Google Sheets sebagai Database Siswa
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
            Masuk dengan akun Google Anda untuk memilih spreadsheet daftar nilai
            yang sudah ada atau membuat database baru di Google Drive. Anda dapat
            menyimpan nama siswa, kelas, nilai kuis evaluasi, progres misi STEM,
            serta log eksperimen laboratorium virtual secara langsung.
          </p>

          {authError && (
            <div className="mt-5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
              {authError}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <GoogleSignInButton
              onClick={() => void onSignIn()}
              disabled={isLoggingIn}
              label={isLoggingIn ? 'Menghubungkan...' : 'Sign in with Google'}
            />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#1E293B] pt-6 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold text-slate-200">
                Data Nama & Nilai Siswa
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Catat identitas siswa, skor kuis evaluasi, predikat kompetensi,
                dan kesimpulan LKPD dalam satu tabel rapi.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">
                Log Eksperimen Laboratorium
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Rekam riwayat percobaan Monohibrid, Dihibrid, Golongan Darah,
                dan Pemuliaan STEM ke tab terpisah.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">
                Kendali Penuh & Konfirmasi
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Setiap penambahan, pembaruan, atau penghapusan baris selalu
                meminta dialog konfirmasi terlebih dahulu.
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-8 lg:px-10">
      {/* Header & Connected Account */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#1E293B] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Database Google Sheets · Sinkronisasi Real-Time
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
            Database Nilai Siswa & Jurnal Laboratorium
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Terhubung sebagai {user?.displayName || user?.email} ({user?.email})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {metadata?.spreadsheetUrl && (
            <a
              href={metadata.spreadsheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500 hover:text-cyan-300"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Buka di Google Sheets</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-rose-500/60 hover:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </div>

      {/* Status Notification */}
      {statusMessage && (
        <div
          className={`mt-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            statusMessage.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-xs underline"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Spreadsheet Selection & Creation Bar */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#1E293B] bg-[#0B0E17] p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-slate-100">
              1. Pilih Spreadsheet Target di Google Drive
            </h2>
            <button
              type="button"
              onClick={() => void loadFilesList()}
              disabled={loadingFiles}
              className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingFiles ? 'animate-spin' : ''}`}
              />
              <span>Muat Ulang Daftar</span>
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <select
              value={selectedSpreadsheetId}
              onChange={(e) => onSelectSpreadsheetId(e.target.value)}
              aria-label="Pilih Google Spreadsheet"
              className="flex-1 rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2.5 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
            >
              {files.length === 0 && (
                <option value="">
                  {loadingFiles
                    ? 'Memuat daftar spreadsheet...'
                    : 'Belum ada spreadsheet dipilih'}
                </option>
              )}
              {files.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>

            {metadata && !hasGenoLabTabs && (
              <button
                type="button"
                onClick={requestInitGenoLabTabs}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 whitespace-nowrap"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Siapkan Tab GenoLab</span>
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={manualIdInput}
              onChange={(e) => setManualIdInput(e.target.value)}
              placeholder="Atau tempel URL / ID Google Sheets lain..."
              className="flex-1 rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleExtractAndLoadId}
              className="rounded-lg border border-[#1E293B] bg-[#111827] px-4 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500"
            >
              Buka ID / URL
            </button>
          </div>
        </div>

        {/* Create New Spreadsheet */}
        <div className="rounded-xl border border-[#1E293B] bg-[#0B0E17] p-5 lg:col-span-5">
          <h2 className="font-display text-sm font-semibold text-slate-100">
            Atau Buat Spreadsheet Database Baru
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Otomatis membuat tab {STUDENT_TAB_NAME} dan {LAB_LOG_TAB_NAME}.
          </p>
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={newSheetTitle}
              onChange={(e) => setNewSheetTitle(e.target.value)}
              placeholder="Nama spreadsheet baru..."
              className="flex-1 rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2.5 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={requestCreateSpreadsheet}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 whitespace-nowrap"
            >
              <FolderPlus className="h-4 w-4" />
              <span>Buat Baru</span>
            </button>
          </div>
        </div>
      </section>

      {/* Current Session Sync Card + Live Metrics */}
      {metadata && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Quick Sync Current Student Session */}
          <div className="rounded-xl border border-[#1E293B] bg-[#111827] p-5 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-emerald-400">
                  Kirim Progres Sesi Belajar Saat Ini
                </p>
                <h2 className="mt-1 font-display text-base font-semibold text-slate-100">
                  Simpan Identitas, Nilai Kuis & Data LKPD ke &ldquo;{metadata.title}&rdquo;
                </h2>
              </div>
              <button
                type="button"
                onClick={requestSyncCurrentStudent}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
              >
                <UploadCloud className="h-4 w-4" />
                <span>Simpan ke Google Sheets</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-[11px] text-slate-400">
                  Nama Siswa
                </label>
                <input
                  type="text"
                  value={lkpd.studentName}
                  onChange={(e) =>
                    onUpdateLkpd({ ...lkpd, studentName: e.target.value })
                  }
                  placeholder="Nama siswa..."
                  className="mt-1 w-full rounded-lg border border-[#1E293B] bg-[#0B0E17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400">Kelas</label>
                <input
                  type="text"
                  value={lkpd.studentClass}
                  onChange={(e) =>
                    onUpdateLkpd({ ...lkpd, studentClass: e.target.value })
                  }
                  placeholder="IX-A"
                  className="mt-1 w-full rounded-lg border border-[#1E293B] bg-[#0B0E17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400">
                  Skor Kuis / Misi STEM
                </label>
                <p className="mt-2 font-mono text-xs font-semibold text-cyan-400 tabular-nums">
                  {bestQuizScore !== null ? `${bestQuizScore}%` : 'Belum kuis'} ·{' '}
                  {mission.completed ? 'STEM Selesai' : 'STEM Aktif'}
                </p>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400">
                  Data Lab di LKPD
                </label>
                <p className="mt-2 font-mono text-xs font-semibold text-slate-200 tabular-nums">
                  {lkpd.records.length} percobaan · {exploredNodesCount}/
                  {totalNodesCount} materi
                </p>
              </div>
            </div>
          </div>

          {/* Live Sheet Summary */}
          <div className="flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#0B0E17] p-5 lg:col-span-4">
            <p className="text-xs font-semibold text-slate-300">
              Ringkasan Tab Aktif: <span className="font-mono text-cyan-400">{activeTabTitle}</span>
            </p>
            <div className="mt-3 grid grid-cols-2 gap-4">
              <div>
                <p className="font-mono text-2xl font-bold text-slate-100 tabular-nums">
                  {liveScoreMetrics.totalRecords}
                </p>
                <p className="text-xs text-slate-400">Total Baris Data</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                  {liveScoreMetrics.avgScore !== null
                    ? `${liveScoreMetrics.avgScore}%`
                    : '—'}
                </p>
                <p className="text-xs text-slate-400">Rata-rata Nilai</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>● Tersinkronisasi dengan Google Sheets</span>
            </div>
          </div>
        </section>
      )}

      {/* Spreadsheet Data Explorer & Editor */}
      {metadata && (
        <section className="mt-6 rounded-xl border border-[#1E293B] bg-[#0B0E17] p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[#1E293B] pb-4 md:flex-row md:items-center">
            {/* Dynamic Sheet Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {metadata.sheets.map((tab) => {
                const isActive = tab.title === activeTabTitle;
                return (
                  <button
                    key={tab.sheetId}
                    type="button"
                    onClick={() => void handleSelectTab(tab.title)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-cyan-500 text-slate-950'
                        : 'border border-[#1E293B] bg-[#111827] text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.title}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama siswa / kelas..."
                  className="rounded-lg border border-[#1E293B] bg-[#111827] py-2 pl-8 pr-3 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => void handleSelectTab(activeTabTitle)}
                disabled={loadingRows}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingRows ? 'animate-spin' : ''}`}
                />
                <span>Segarkan</span>
              </button>
            </div>
          </div>

          {/* Add Manual Record Bar */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-[#1E293B] bg-[#111827] p-4 sm:grid-cols-6">
            <input
              type="text"
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              placeholder="Nama siswa baru..."
              className="rounded-lg border border-[#1E293B] bg-[#0B0E17] px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none sm:col-span-2"
            />
            <input
              type="text"
              value={manualClass}
              onChange={(e) => setManualClass(e.target.value)}
              placeholder="Kelas (mis. IX-A)"
              className="rounded-lg border border-[#1E293B] bg-[#0B0E17] px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
            <input
              type="text"
              value={manualGroup}
              onChange={(e) => setManualGroup(e.target.value)}
              placeholder="Kelompok"
              className="rounded-lg border border-[#1E293B] bg-[#0B0E17] px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              max={100}
              value={manualScore}
              onChange={(e) => setManualScore(e.target.value)}
              placeholder="Nilai (0-100)"
              className="rounded-lg border border-[#1E293B] bg-[#0B0E17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={requestAddManualRow}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Baris</span>
            </button>
          </div>

          {/* Data Table */}
          <div className="mt-5 overflow-x-auto">
            {loadingRows ? (
              <p className="py-10 text-center text-sm text-slate-400">
                Memuat data dari Google Sheets...
              </p>
            ) : headers.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">
                Tab ini masih kosong. Tambahkan data siswa di atas atau klik
                &ldquo;Simpan ke Google Sheets&rdquo;.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#1E293B] text-slate-400">
                    <th className="pb-3 pr-3 font-mono">#</th>
                    {headers.map((h, i) => (
                      <th key={i} className="pb-3 pr-4 font-semibold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                    <th className="pb-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={headers.length + 2}
                        className="py-8 text-center text-slate-400"
                      >
                        Tidak ada baris yang cocok dengan pencarian Anda.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map(({ row, sheetRowNumber, zeroIndex }) => {
                      const isEditing = editingRowIndex === sheetRowNumber;
                      return (
                        <tr key={sheetRowNumber} className="text-slate-200">
                          <td className="py-3 pr-3 font-mono text-slate-500 tabular-nums">
                            {sheetRowNumber}
                          </td>
                          {headers.map((_, colIdx) => (
                            <td key={colIdx} className="py-3 pr-4 align-top">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editDraft[colIdx] ?? ''}
                                  onChange={(e) => {
                                    const copy = [...editDraft];
                                    copy[colIdx] = e.target.value;
                                    setEditDraft(copy);
                                  }}
                                  className="w-full min-w-[90px] rounded border border-cyan-500/60 bg-[#111827] px-2 py-1 text-xs text-slate-100 focus:outline-none"
                                />
                              ) : (
                                <span className="block max-w-[220px] truncate">
                                  {row[colIdx] ?? '—'}
                                </span>
                              )}
                            </td>
                          ))}
                          <td className="py-3 text-right whitespace-nowrap">
                            {isEditing ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={requestSaveEditedRow}
                                  className="rounded bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400"
                                >
                                  Simpan
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingRowIndex(null)}
                                  className="rounded border border-[#1E293B] bg-[#111827] px-2.5 py-1 text-[11px] text-slate-300"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingRowIndex(sheetRowNumber);
                                    setEditDraft(
                                      headers.map((_, i) => row[i] ?? '')
                                    );
                                  }}
                                  aria-label={`Edit baris ${sheetRowNumber}`}
                                  className="rounded p-1.5 text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-400"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    requestDeleteRow(
                                      sheetRowNumber,
                                      zeroIndex,
                                      row.slice(0, 4).join(' · ')
                                    )
                                  }
                                  aria-label={`Hapus baris ${sheetRowNumber}`}
                                  className="rounded p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      {/* Mandatory Confirmation Dialog for Mutating Operations */}
      <ConfirmActionModal
        open={pendingAction !== null}
        title={pendingAction?.title ?? ''}
        description={pendingAction?.description ?? ''}
        details={pendingAction?.details}
        confirmLabel={pendingAction?.confirmLabel ?? 'Konfirmasi'}
        tone={pendingAction?.tone ?? 'cyan'}
        isProcessing={isMutating}
        onConfirm={() => void executeConfirmedAction()}
        onCancel={() => setPendingAction(null)}
      />
    </main>
  );
}
