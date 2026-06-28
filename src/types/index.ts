export interface ExcelRow {
  [key: string]: string | number | boolean | Date | null | undefined;
}

export interface SheetData {
  name: string;
  headers: string[];
  rows: ExcelRow[];
}

export interface Department {
  name: string;
  count: number;
  employees: ExcelRow[];
}

export interface GroupMapping {
  groupName: string;
  departments: string[];
  keywords: string[];
}

export interface MappingResult {
  department: string;
  mappedGroup: string;
  confidence: number;
  isManual: boolean;
}

export interface KPIData {
  totalEmployees: number;
  groupCounts: Record<string, number>;
  departmentCounts: Record<string, number>;
  positionCounts: Record<string, number>;
  educationCounts: Record<string, number>;
  statusCounts: Record<string, number>;
}

export interface FilterState {
  group: string;
  department: string;
  position: string;
  education: string;
  status: string;
  search: string;
}

export type PageType = 'upload' | 'dashboard' | 'analysis' | 'datatable' | 'report' | 'settings';

export interface AppState {
  sheets: SheetData[];
  activeSheet: number;
  mappings: MappingResult[];
  filters: FilterState;
  currentPage: PageType;
  darkMode: boolean;
  geminiApiKey: string;
  isLoading: boolean;
  error: string | null;
  hasData: boolean;
  detectedDeptColumn: string | null;
  detectedNameColumn: string | null;
  detectedPositionColumn: string | null;
  detectedEducationColumn: string | null;
  detectedStatusColumn: string | null;
  detectedDateColumn: string | null;
}
