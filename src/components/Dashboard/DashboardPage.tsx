import React from 'react';
import { useApp } from '../../context/AppContext';
import { SheetSelector } from '../Upload/SheetSelector';
import { KPICards } from './KPICards';
import { Charts } from './Charts';
import { GroupAnalysis } from './GroupAnalysis';
import { FileUploader } from '../Upload/FileUploader';

export function DashboardPage() {
  const { state, dispatch } = useApp();

  if (!state.hasData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <FileUploader />
        <div className="mt-8">
          <button 
            onClick={() => dispatch({ type: 'RESET_DATA' })}
            className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium"
          >
            Hoặc xem với dữ liệu Demo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <SheetSelector />
      <KPICards />
      <Charts />
      
      <div className="mt-10 mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Phân tích chuyên sâu 2 nhóm chính</h2>
      </div>
      
      <GroupAnalysis />
    </div>
  );
}
