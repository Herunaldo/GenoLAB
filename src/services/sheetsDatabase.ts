import {
  LkpdData,
  SpreadsheetFile,
  SpreadsheetMetadata,
  StemMissionState,
} from '../types/genetics';

export const STUDENT_TAB_NAME = 'Rekap_Nilai_Siswa';
export const LAB_LOG_TAB_NAME = 'Log_Eksperimen_Lab';

export const STUDENT_HEADERS = [
  'ID_Catatan',
  'Waktu_Simpan',
  'Nama_Siswa',
  'Kelas',
  'Kelompok',
  'Materi_DNA_Selesai',
  'Misi_STEM',
  'Skor_Kuis (%)',
  'Predikat',
  'Jumlah_Data_Lab',
  'Kesimpulan_LKPD',
];

export const LAB_LOG_HEADERS = [
  'Waktu',
  'Nama_Siswa',
  'Kelas',
  'Modul_Eksperimen',
  'Induk_P1',
  'Induk_P2',
  'Sampel_N',
  'Ringkasan_Teoritis',
  'Ringkasan_Empiris',
];

async function parseGoogleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      data?.error?.message ||
      `Permintaan Google API gagal (HTTP ${res.status}).`;
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

function quoteSheetRange(sheetTitle: string, range: string): string {
  const escaped = sheetTitle.replace(/'/g, "''");
  return `'${escaped}'!${range}`;
}

export async function listUserSpreadsheets(
  accessToken: string
): Promise<SpreadsheetFile[]> {
  const q = encodeURIComponent(
    "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false"
  );
  const fields = encodeURIComponent(
    'files(id,name,modifiedTime,webViewLink)'
  );
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=modifiedTime%20desc&pageSize=30`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await parseGoogleResponse<{ files?: SpreadsheetFile[] }>(res);
  return data.files ?? [];
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const fields = encodeURIComponent(
    'spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(sheetId,title,gridProperties)'
  );
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}?fields=${fields}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const raw = await parseGoogleResponse<{
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: Array<{
      properties?: {
        sheetId?: number;
        title?: string;
        gridProperties?: { rowCount?: number; columnCount?: number };
      };
    }>;
  }>(res);

  return {
    spreadsheetId: raw.spreadsheetId,
    title: raw.properties?.title ?? 'Spreadsheet Tanpa Judul',
    spreadsheetUrl: raw.spreadsheetUrl,
    sheets: (raw.sheets ?? []).map((s) => ({
      sheetId: s.properties?.sheetId ?? 0,
      title: s.properties?.title ?? 'Tab',
      rowCount: s.properties?.gridProperties?.rowCount ?? 1000,
      columnCount: s.properties?.gridProperties?.columnCount ?? 26,
    })),
  };
}

export async function readSheetRows(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string
): Promise<string[][]> {
  const fullRange = encodeURIComponent(quoteSheetRange(sheetTitle, 'A1:Z500'));
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}/values/${fullRange}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await parseGoogleResponse<{ values?: string[][] }>(res);
  return data.values ?? [];
}

export async function createDatabaseSpreadsheet(
  accessToken: string,
  title: string
): Promise<SpreadsheetMetadata> {
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: title.trim() || 'Database GenoLab STEM Kelas 9',
      },
      sheets: [
        {
          properties: {
            title: STUDENT_TAB_NAME,
            gridProperties: { frozenRowCount: 1 },
          },
        },
        {
          properties: {
            title: LAB_LOG_TAB_NAME,
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });

  const created = await parseGoogleResponse<{
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: Array<{
      properties?: {
        sheetId?: number;
        title?: string;
        gridProperties?: { rowCount?: number; columnCount?: number };
      };
    }>;
  }>(createRes);

  // Populate header rows on both tabs
  await batchUpdateValues(accessToken, created.spreadsheetId, [
    {
      range: quoteSheetRange(STUDENT_TAB_NAME, 'A1:K1'),
      values: [STUDENT_HEADERS],
    },
    {
      range: quoteSheetRange(LAB_LOG_TAB_NAME, 'A1:I1'),
      values: [LAB_LOG_HEADERS],
    },
  ]);

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title ?? title,
    spreadsheetUrl: created.spreadsheetUrl,
    sheets: (created.sheets ?? []).map((s) => ({
      sheetId: s.properties?.sheetId ?? 0,
      title: s.properties?.title ?? 'Tab',
      rowCount: s.properties?.gridProperties?.rowCount ?? 1000,
      columnCount: s.properties?.gridProperties?.columnCount ?? 26,
    })),
  };
}

export async function initializeGenoLabTabs(
  accessToken: string,
  metadata: SpreadsheetMetadata
): Promise<SpreadsheetMetadata> {
  const existingTitles = new Set(metadata.sheets.map((s) => s.title));
  const requests: Array<{ addSheet: { properties: { title: string; gridProperties: { frozenRowCount: number } } } }> = [];

  if (!existingTitles.has(STUDENT_TAB_NAME)) {
    requests.push({
      addSheet: {
        properties: {
          title: STUDENT_TAB_NAME,
          gridProperties: { frozenRowCount: 1 },
        },
      },
    });
  }
  if (!existingTitles.has(LAB_LOG_TAB_NAME)) {
    requests.push({
      addSheet: {
        properties: {
          title: LAB_LOG_TAB_NAME,
          gridProperties: { frozenRowCount: 1 },
        },
      },
    });
  }

  if (requests.length > 0) {
    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        metadata.spreadsheetId
      )}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests }),
      }
    );
    await parseGoogleResponse(res);
  }

  const valueUpdates: { range: string; values: string[][] }[] = [];
  if (!existingTitles.has(STUDENT_TAB_NAME)) {
    valueUpdates.push({
      range: quoteSheetRange(STUDENT_TAB_NAME, 'A1:K1'),
      values: [STUDENT_HEADERS],
    });
  }
  if (!existingTitles.has(LAB_LOG_TAB_NAME)) {
    valueUpdates.push({
      range: quoteSheetRange(LAB_LOG_TAB_NAME, 'A1:I1'),
      values: [LAB_LOG_HEADERS],
    });
  }

  if (valueUpdates.length > 0) {
    await batchUpdateValues(accessToken, metadata.spreadsheetId, valueUpdates);
  }

  return getSpreadsheetMetadata(accessToken, metadata.spreadsheetId);
}

async function batchUpdateValues(
  accessToken: string,
  spreadsheetId: string,
  data: { range: string; values: string[][] }[]
): Promise<void> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data,
      }),
    }
  );
  await parseGoogleResponse(res);
}

export async function appendRowsToSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  rows: (string | number)[][]
): Promise<void> {
  if (rows.length === 0) return;
  const range = encodeURIComponent(quoteSheetRange(sheetTitle, 'A:Z'));
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ values: rows }),
  });
  await parseGoogleResponse(res);
}

export async function updateSheetRow(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  rowNumberOneBased: number,
  rowValues: (string | number)[]
): Promise<void> {
  const range = encodeURIComponent(
    quoteSheetRange(sheetTitle, `A${rowNumberOneBased}:Z${rowNumberOneBased}`)
  );
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}/values/${range}?valueInputOption=USER_ENTERED`;

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ values: [rowValues] }),
  });
  await parseGoogleResponse(res);
}

export async function deleteSheetRow(
  accessToken: string,
  spreadsheetId: string,
  sheetId: number,
  rowIndexZeroBased: number
): Promise<void> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}:batchUpdate`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId,
              dimension: 'ROWS',
              startIndex: rowIndexZeroBased,
              endIndex: rowIndexZeroBased + 1,
            },
          },
        },
      ],
    }),
  });
  await parseGoogleResponse(res);
}

export function buildStudentSummaryRow(params: {
  lkpd: LkpdData;
  exploredNodesCount: number;
  totalNodesCount: number;
  mission: StemMissionState;
  bestQuizScore: number | null;
}): (string | number)[] {
  const { lkpd, exploredNodesCount, totalNodesCount, mission, bestQuizScore } = params;
  const nowStr = new Date().toLocaleString('id-ID');
  const scoreDisplay = bestQuizScore !== null ? bestQuizScore : 0;
  const predikat =
    bestQuizScore === null
      ? 'Belum Kuis'
      : bestQuizScore >= 85
      ? 'Sangat Kompeten'
      : bestQuizScore >= 70
      ? 'Tuntas'
      : 'Perlu Penguatan';

  return [
    `GL-${Date.now().toString().slice(-6)}`,
    nowStr,
    lkpd.studentName.trim() || 'Siswa Tanpa Nama',
    lkpd.studentClass.trim() || 'IX',
    lkpd.groupName.trim() || '-',
    `${exploredNodesCount}/${totalNodesCount}`,
    mission.completed ? `Selesai (${mission.generationCount} gen)` : 'Belum Selesai',
    scoreDisplay,
    predikat,
    lkpd.records.length,
    lkpd.answers.conclusion.trim() || '-',
  ];
}
