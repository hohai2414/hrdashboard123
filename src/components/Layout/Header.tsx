import React from 'react';
import { useApp } from '../../context/AppContext';
import { Sun, Moon, Database } from 'lucide-react';

export function Header() {
  const { state, dispatch } = useApp();

  const getPageTitle = () => {
    switch (state.currentPage) {
      case 'upload': return 'Upload Dữ liệu';
      case 'dashboard': return 'Dashboard Tổng quan';
      case 'analysis': return 'Phân tích nhóm';
      case 'datatable': return 'Bảng dữ liệu chi tiết';
      case 'report': return 'Báo cáo AI Gemini';
      case 'settings': return 'Cài đặt hệ thống';
      default: return 'HR Dashboard Analytics';
    }
  };

  return (
    <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center">
        <h1 className="text-xl font-semibold text-gray-800 dark:text-white">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center space-x-4">
        {state.hasData && (
          <div className="hidden md:flex items-center text-sm px-3 py-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full border border-green-200 dark:border-green-800/50">
            <Database size={14} className="mr-1.5" />
            <span>Đã tải dữ liệu</span>
            {state.sheets.length > 0 && (
              <span className="ml-1 opacity-75">({state.sheets[state.activeSheet]?.rows.length || 0} dòng)</span>
            )}
          </div>
        )}

        <button
          onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
          className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title={state.darkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
        >
          {state.darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
}
