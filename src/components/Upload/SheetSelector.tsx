import React from 'react';
import { useApp } from '../../context/AppContext';
import { Database, TableProperties } from 'lucide-react';
import { useFuzzyMapping } from '../../hooks/useFuzzyMapping';

export function SheetSelector() {
  const { state, dispatch } = useApp();
  const { mapDepartments } = useFuzzyMapping();

  if (!state.hasData || state.sheets.length <= 1) {
    return null;
  }

  const handleSheetChange = (index: number) => {
    dispatch({ type: 'SET_ACTIVE_SHEET', payload: index });
    
    // Remap departments if we switch sheets
    const newSheet = state.sheets[index];
    const deptCol = state.detectedDeptColumn;
    
    if (deptCol && newSheet && newSheet.rows.length > 0) {
      const uniqueDepts = Array.from(
        new Set(
          newSheet.rows
            .map(row => row[deptCol])
            .filter(Boolean)
            .map(String)
        )
      );
      
      const mappings = mapDepartments(uniqueDepts);
      dispatch({ type: 'SET_MAPPINGS', payload: mappings });
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-center text-gray-700 dark:text-gray-300">
        <Database size={20} className="mr-2 text-indigo-500" />
        <span className="font-medium">File có nhiều Sheet:</span>
      </div>
      
      <div className="flex-1 w-full flex overflow-x-auto pb-1 sm:pb-0 gap-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
        {state.sheets.map((sheet, index) => {
          const isActive = state.activeSheet === index;
          return (
            <button
              key={index}
              onClick={() => handleSheetChange(index)}
              className={`flex items-center px-4 py-2 rounded-lg whitespace-nowrap transition-colors text-sm font-medium ${
                isActive 
                  ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800' 
                  : 'bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <TableProperties size={16} className={`mr-2 ${isActive ? 'text-indigo-500' : 'text-gray-400'}`} />
              {sheet.name}
              <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                isActive ? 'bg-indigo-200 dark:bg-indigo-800' : 'bg-gray-200 dark:bg-gray-700'
              }`}>
                {sheet.rows.length}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
