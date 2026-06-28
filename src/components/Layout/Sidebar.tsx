import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Upload, 
  LayoutDashboard, 
  PieChart, 
  Table, 
  FileText, 
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { PageType } from '../../types';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const { state, dispatch } = useApp();

  const menuItems: { id: PageType; label: string; icon: React.ReactNode }[] = [
    { id: 'upload', label: 'Upload Dữ liệu', icon: <Upload size={20} /> },
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'analysis', label: 'Phân tích nhóm', icon: <PieChart size={20} /> },
    { id: 'datatable', label: 'Bảng dữ liệu', icon: <Table size={20} /> },
    { id: 'report', label: 'Báo cáo AI', icon: <FileText size={20} /> },
    { id: 'settings', label: 'Cài đặt', icon: <Settings size={20} /> },
  ];

  return (
    <aside 
      className={`bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 flex flex-col ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-700">
        {!isCollapsed && (
          <div className="font-bold text-lg text-indigo-600 dark:text-indigo-400 whitespace-nowrap overflow-hidden text-ellipsis">
            HR Analytics
          </div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 transition-colors ${isCollapsed ? 'mx-auto' : ''}`}
          title={isCollapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {menuItems.map((item) => {
            const isActive = state.currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => dispatch({ type: 'SET_CURRENT_PAGE', payload: item.id })}
                className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-medium' 
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <div className={`flex items-center justify-center ${isCollapsed ? 'mx-auto' : 'mr-3'}`}>
                  {item.icon}
                </div>
                {!isCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>
      
      {!isCollapsed && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-xs text-center text-gray-500 dark:text-gray-400">
          Powered by Gemini AI
        </div>
      )}
    </aside>
  );
}
