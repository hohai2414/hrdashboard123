import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AppState, SheetData, MappingResult, FilterState, PageType } from '../types';
import { DEMO_SHEET_DATA, DEMO_MAPPINGS } from '../data/demoData';

type Action =
  | { type: 'SET_SHEETS'; payload: SheetData[] }
  | { type: 'SET_ACTIVE_SHEET'; payload: number }
  | { type: 'SET_MAPPINGS'; payload: MappingResult[] }
  | { type: 'UPDATE_MAPPING'; payload: { department: string; newGroup: string } }
  | { type: 'SET_FILTERS'; payload: Partial<FilterState> }
  | { type: 'SET_CURRENT_PAGE'; payload: PageType }
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'SET_GEMINI_API_KEY'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_DETECTED_COLUMNS'; payload: Partial<Pick<AppState, 'detectedDeptColumn' | 'detectedNameColumn' | 'detectedPositionColumn' | 'detectedEducationColumn' | 'detectedStatusColumn' | 'detectedDateColumn'>> }
  | { type: 'RESET_DATA' };

const defaultFilters: FilterState = {
  group: '',
  department: '',
  position: '',
  education: '',
  status: '',
  search: '',
};

const getInitialState = (): AppState => {
  const darkMode = localStorage.getItem('hr-dashboard-dark-mode') === 'true';
  const geminiApiKey = localStorage.getItem('hr-dashboard-gemini-key') || '';
  
  return {
    sheets: [DEMO_SHEET_DATA],
    activeSheet: 0,
    mappings: DEMO_MAPPINGS,
    filters: defaultFilters,
    currentPage: 'dashboard',
    darkMode,
    geminiApiKey,
    isLoading: false,
    error: null,
    hasData: true,
    detectedDeptColumn: 'Phòng ban',
    detectedNameColumn: 'Họ và tên',
    detectedPositionColumn: 'Chức vụ',
    detectedEducationColumn: 'Trình độ',
    detectedStatusColumn: 'Trạng thái',
    detectedDateColumn: 'Ngày vào',
  };
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_SHEETS':
      return { ...state, sheets: action.payload, hasData: true, error: null };
    case 'SET_ACTIVE_SHEET':
      return { ...state, activeSheet: action.payload };
    case 'SET_MAPPINGS':
      return { ...state, mappings: action.payload };
    case 'UPDATE_MAPPING':
      return {
        ...state,
        mappings: state.mappings.map((m) =>
          m.department === action.payload.department
            ? { ...m, mappedGroup: action.payload.newGroup, isManual: true, confidence: 1 }
            : m
        ),
      };
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'SET_CURRENT_PAGE':
      return { ...state, currentPage: action.payload };
    case 'TOGGLE_DARK_MODE': {
      const newDarkMode = !state.darkMode;
      localStorage.setItem('hr-dashboard-dark-mode', String(newDarkMode));
      return { ...state, darkMode: newDarkMode };
    }
    case 'SET_GEMINI_API_KEY':
      localStorage.setItem('hr-dashboard-gemini-key', action.payload);
      return { ...state, geminiApiKey: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_DETECTED_COLUMNS':
      return { ...state, ...action.payload };
    case 'RESET_DATA':
      return {
        ...state,
        sheets: [DEMO_SHEET_DATA],
        activeSheet: 0,
        mappings: DEMO_MAPPINGS,
        filters: defaultFilters,
        hasData: true,
        error: null,
        detectedDeptColumn: 'Phòng ban',
        detectedNameColumn: 'Họ và tên',
        detectedPositionColumn: 'Chức vụ',
        detectedEducationColumn: 'Trình độ',
        detectedStatusColumn: 'Trạng thái',
        detectedDateColumn: 'Ngày vào',
      };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState);

  useEffect(() => {
    if (state.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.darkMode]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
