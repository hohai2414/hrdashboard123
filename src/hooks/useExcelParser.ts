import { useCallback } from 'react';
import * as XLSX from 'xlsx';
import { SheetData, ExcelRow } from '../types';
import {
  DEPT_COLUMN_KEYWORDS,
  NAME_COLUMN_KEYWORDS,
  POSITION_COLUMN_KEYWORDS,
  EDUCATION_COLUMN_KEYWORDS,
  STATUS_COLUMN_KEYWORDS,
  DATE_COLUMN_KEYWORDS,
} from '../constants/groups';

function detectColumn(headers: string[], keywords: string[]): string | null {
  const normalizedHeaders = headers.map((h) => h.toLowerCase().trim());
  for (const keyword of keywords) {
    const idx = normalizedHeaders.findIndex((h) => h.includes(keyword.toLowerCase()));
    if (idx !== -1) return headers[idx];
  }
  return null;
}

export function useExcelParser() {
  const parseFile = useCallback((file: File): Promise<{
    sheets: SheetData[];
    detectedColumns: {
      dept: string | null;
      name: string | null;
      position: string | null;
      education: string | null;
      status: string | null;
      date: string | null;
    };
  }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          if (!data) {
            reject(new Error('Không thể đọc file. Vui lòng thử lại.'));
            return;
          }

          const workbook = XLSX.read(data, { type: 'array', cellDates: true });

          if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
            reject(new Error('File không chứa sheet nào. Vui lòng kiểm tra lại file.'));
            return;
          }

          const sheets: SheetData[] = workbook.SheetNames.map((sheetName) => {
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json<ExcelRow>(worksheet, {
              defval: '',
              raw: false,
            });

            const headers = jsonData.length > 0 ? Object.keys(jsonData[0]) : [];

            return {
              name: sheetName,
              headers,
              rows: jsonData,
            };
          });

          const validSheets = sheets.filter((s) => s.rows.length > 0);
          if (validSheets.length === 0) {
            reject(new Error('Không tìm thấy dữ liệu trong file. Vui lòng kiểm tra file có chứa dữ liệu.'));
            return;
          }

          const firstSheet = validSheets[0];
          const detectedColumns = {
            dept: detectColumn(firstSheet.headers, DEPT_COLUMN_KEYWORDS),
            name: detectColumn(firstSheet.headers, NAME_COLUMN_KEYWORDS),
            position: detectColumn(firstSheet.headers, POSITION_COLUMN_KEYWORDS),
            education: detectColumn(firstSheet.headers, EDUCATION_COLUMN_KEYWORDS),
            status: detectColumn(firstSheet.headers, STATUS_COLUMN_KEYWORDS),
            date: detectColumn(firstSheet.headers, DATE_COLUMN_KEYWORDS),
          };

          resolve({ sheets: validSheets, detectedColumns });
        } catch (err) {
          reject(new Error('Lỗi khi đọc file: ' + (err instanceof Error ? err.message : 'Unknown error')));
        }
      };

      reader.onerror = () => {
        reject(new Error('Lỗi khi đọc file. Vui lòng thử lại.'));
      };

      reader.readAsArrayBuffer(file);
    });
  }, []);

  return { parseFile };
}
