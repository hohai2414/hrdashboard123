import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { FilterBar } from './FilterBar';
import { UNCLASSIFIED_GROUP, GROUP_COLORS } from '../../constants/groups';
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';

export function DataTable() {
  const { state } = useApp();
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const { sheets, activeSheet, mappings, filters, hasData } = state;

  const processedData = useMemo(() => {
    if (!hasData || sheets.length === 0) return { rows: [], headers: [] };

    const sheet = sheets[activeSheet];
    const { detectedDeptColumn, detectedNameColumn, detectedPositionColumn, detectedEducationColumn, detectedStatusColumn } = state;
    
    // Add mapping group to rows
    let enrichedRows: any[] = sheet.rows.map(row => {
      const dept = detectedDeptColumn ? String(row[detectedDeptColumn] || '') : '';
      const mapping = mappings.find(m => m.department === dept);
      const group = mapping?.mappedGroup || UNCLASSIFIED_GROUP;
      
      return { ...row, _group: group };
    });

    // Apply filters
    enrichedRows = enrichedRows.filter(row => {
      let match = true;
      
      if (filters.group && row._group !== filters.group) match = false;
      
      if (detectedDeptColumn && filters.department && String(row[detectedDeptColumn]) !== filters.department) match = false;
      if (detectedPositionColumn && filters.position && String(row[detectedPositionColumn]) !== filters.position) match = false;
      if (detectedEducationColumn && filters.education && String(row[detectedEducationColumn]) !== filters.education) match = false;
      if (detectedStatusColumn && filters.status && String(row[detectedStatusColumn]) !== filters.status) match = false;
      
      if (filters.search && detectedNameColumn) {
        const name = String(row[detectedNameColumn] || '').toLowerCase();
        if (!name.includes(filters.search.toLowerCase())) match = false;
      }
      
      return match;
    });

    // Apply sorting
    if (sortConfig) {
      enrichedRows.sort((a: any, b: any) => {
        let valA = a[sortConfig.key];
        let valB = b[sortConfig.key];
        
        // Handle undefined/null
        if (valA === undefined || valA === null) valA = '';
        if (valB === undefined || valB === null) valB = '';
        
        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return { 
      rows: enrichedRows, 
      headers: ['_group', ...sheet.headers] // Add custom column for group
    };
  }, [sheets, activeSheet, mappings, filters, sortConfig, hasData, state]);

  const requestSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  if (!hasData) return null;

  // Pagination
  const totalPages = Math.ceil(processedData.rows.length / itemsPerPage);
  const paginatedRows = processedData.rows.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6">
      <FilterBar />
      
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-280px)] min-h-[400px]">
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-400 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 font-medium whitespace-nowrap bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 w-12 text-center">STT</th>
                {processedData.headers.map((header) => {
                  const isGroupCol = header === '_group';
                  const displayHeader = isGroupCol ? 'Nhóm Phân Loại' : header;
                  
                  return (
                    <th 
                      key={header} 
                      className="px-4 py-3 font-medium whitespace-nowrap cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700"
                      onClick={() => requestSort(header)}
                    >
                      <div className="flex items-center">
                        {displayHeader}
                        {sortConfig?.key === header ? (
                          sortConfig.direction === 'asc' ? <ArrowUp size={14} className="ml-1 text-indigo-500" /> : <ArrowDown size={14} className="ml-1 text-indigo-500" />
                        ) : (
                          <ArrowUpDown size={14} className="ml-1 opacity-20" />
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length > 0 ? (
                paginatedRows.map((row, idx) => (
                  <tr 
                    key={idx} 
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <td className="px-4 py-3 text-center text-gray-400">
                      {(currentPage - 1) * itemsPerPage + idx + 1}
                    </td>
                    {processedData.headers.map((header) => {
                      const value = row[header];
                      const isGroupCol = header === '_group';
                      
                      if (isGroupCol) {
                        const groupName = String(value);
                        const colors = GROUP_COLORS[groupName] || GROUP_COLORS[UNCLASSIFIED_GROUP];
                        
                        return (
                          <td key={header} className="px-4 py-3 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded text-xs font-medium border ${colors.bg} ${colors.text} ${colors.border}`}>
                              {groupName}
                            </span>
                          </td>
                        );
                      }

                      return (
                        <td key={header} className="px-4 py-3 whitespace-nowrap max-w-xs truncate" title={String(value || '')}>
                          {value instanceof Date ? value.toLocaleDateString('vi-VN') : String(value || '')}
                        </td>
                      );
                    })}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={processedData.headers.length + 1} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    Không tìm thấy dữ liệu phù hợp với bộ lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Footer */}
        {totalPages > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Hiển thị <span className="font-medium text-gray-900 dark:text-white">{(currentPage - 1) * itemsPerPage + 1}</span> đến{' '}
              <span className="font-medium text-gray-900 dark:text-white">
                {Math.min(currentPage * itemsPerPage, processedData.rows.length)}
              </span>{' '}
              trong tổng số <span className="font-medium text-gray-900 dark:text-white">{processedData.rows.length}</span> kết quả
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) pageNum = i + 1;
                  else if (currentPage <= 3) pageNum = i + 1;
                  else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                  else pageNum = currentPage - 2 + i;
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded flex items-center justify-center text-sm font-medium transition-colors ${
                        currentPage === pageNum
                          ? 'bg-indigo-600 text-white border border-indigo-600'
                          : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
