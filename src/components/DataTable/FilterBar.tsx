import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, Filter, X } from 'lucide-react';
import { ALL_GROUPS, UNCLASSIFIED_GROUP } from '../../constants/groups';

export function FilterBar() {
  const { state, dispatch } = useApp();
  const { filters } = state;

  const filterOptions = useMemo(() => {
    if (!state.hasData || state.sheets.length === 0) return null;
    
    const sheet = state.sheets[state.activeSheet];
    const depts = new Set<string>();
    const positions = new Set<string>();
    const educations = new Set<string>();
    const statuses = new Set<string>();

    const { detectedDeptColumn, detectedPositionColumn, detectedEducationColumn, detectedStatusColumn } = state;

    sheet.rows.forEach(row => {
      if (detectedDeptColumn && row[detectedDeptColumn]) depts.add(String(row[detectedDeptColumn]));
      if (detectedPositionColumn && row[detectedPositionColumn]) positions.add(String(row[detectedPositionColumn]));
      if (detectedEducationColumn && row[detectedEducationColumn]) educations.add(String(row[detectedEducationColumn]));
      if (detectedStatusColumn && row[detectedStatusColumn]) statuses.add(String(row[detectedStatusColumn]));
    });

    return {
      groups: [ALL_GROUPS[0].groupName, ALL_GROUPS[1].groupName, UNCLASSIFIED_GROUP],
      departments: Array.from(depts).sort(),
      positions: Array.from(positions).sort(),
      educations: Array.from(educations).sort(),
      statuses: Array.from(statuses).sort(),
    };
  }, [state.sheets, state.activeSheet, state.hasData, state.detectedDeptColumn, state.detectedPositionColumn, state.detectedEducationColumn, state.detectedStatusColumn]);

  const hasActiveFilters = filters.group || filters.department || filters.position || filters.education || filters.status || filters.search;

  const handleReset = () => {
    dispatch({
      type: 'SET_FILTERS',
      payload: {
        group: '',
        department: '',
        position: '',
        education: '',
        status: '',
        search: ''
      }
    });
  };

  if (!filterOptions) return null;

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 dark:text-white flex items-center">
          <Filter size={18} className="mr-2 text-indigo-500" />
          Bộ lọc dữ liệu
        </h3>
        
        {hasActiveFilters && (
          <button 
            onClick={handleReset}
            className="text-xs flex items-center text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
          >
            <X size={14} className="mr-1" />
            Xóa bộ lọc
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Search */}
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên..."
            value={filters.search}
            onChange={(e) => dispatch({ type: 'SET_FILTERS', payload: { search: e.target.value } })}
            className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
          />
        </div>

        {/* Group Filter */}
        <div>
          <select
            value={filters.group}
            onChange={(e) => dispatch({ type: 'SET_FILTERS', payload: { group: e.target.value } })}
            className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
          >
            <option value="">Tất cả Nhóm</option>
            {filterOptions.groups.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        {/* Department Filter */}
        {state.detectedDeptColumn && (
          <div>
            <select
              value={filters.department}
              onChange={(e) => dispatch({ type: 'SET_FILTERS', payload: { department: e.target.value } })}
              className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
            >
              <option value="">Tất cả Bộ phận</option>
              {filterOptions.departments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        )}

        {/* Position Filter */}
        {state.detectedPositionColumn && (
          <div>
            <select
              value={filters.position}
              onChange={(e) => dispatch({ type: 'SET_FILTERS', payload: { position: e.target.value } })}
              className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
            >
              <option value="">Tất cả Chức vụ</option>
              {filterOptions.positions.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        )}

        {/* Status Filter */}
        {state.detectedStatusColumn && (
          <div>
            <select
              value={filters.status}
              onChange={(e) => dispatch({ type: 'SET_FILTERS', payload: { status: e.target.value } })}
              className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
            >
              <option value="">Tất cả Trạng thái</option>
              {filterOptions.statuses.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
