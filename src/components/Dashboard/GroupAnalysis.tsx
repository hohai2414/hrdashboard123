import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ALL_GROUPS, UNCLASSIFIED_GROUP, GROUP_COLORS } from '../../constants/groups';

export function GroupAnalysis() {
  const { state, dispatch } = useApp();

  const groupData = useMemo(() => {
    if (!state.hasData || state.sheets.length === 0) return null;

    const sheet = state.sheets[state.activeSheet];
    const deptCol = state.detectedDeptColumn;
    const posCol = state.detectedPositionColumn;
    
    if (!deptCol) return null;

    const data: Record<string, {
      total: number;
      departments: Record<string, number>;
      positions: Record<string, number>;
    }> = {
      [ALL_GROUPS[0].groupName]: { total: 0, departments: {}, positions: {} },
      [ALL_GROUPS[1].groupName]: { total: 0, departments: {}, positions: {} },
      [UNCLASSIFIED_GROUP]: { total: 0, departments: {}, positions: {} }
    };

    sheet.rows.forEach(row => {
      const dept = String(row[deptCol] || '');
      const pos = posCol ? String(row[posCol] || 'Chưa rõ') : 'Chưa rõ';
      if (!dept) return;

      const mapping = state.mappings.find(m => m.department === dept);
      const groupName = mapping?.mappedGroup || UNCLASSIFIED_GROUP;

      data[groupName].total++;
      data[groupName].departments[dept] = (data[groupName].departments[dept] || 0) + 1;
      data[groupName].positions[pos] = (data[groupName].positions[pos] || 0) + 1;
    });

    return data;
  }, [state.sheets, state.activeSheet, state.mappings, state.detectedDeptColumn, state.detectedPositionColumn, state.hasData]);

  if (!groupData) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      {ALL_GROUPS.map(group => {
        const data = groupData[group.groupName];
        const colors = GROUP_COLORS[group.groupName];
        
        const topDepts = Object.entries(data.departments)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5);
          
        const topPositions = Object.entries(data.positions)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5);

        return (
          <div key={group.groupName} className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col">
            <div className={`p-4 bg-gradient-to-r ${colors.gradient} text-white`}>
              <h3 className="text-xl font-bold">{group.groupName}</h3>
              <p className="text-white/80 text-sm mt-1">{data.total} nhân sự • {Object.keys(data.departments).length} phòng ban</p>
            </div>
            
            <div className="p-5 flex-1 flex flex-col gap-6">
              <div>
                <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Top Phòng Ban</h4>
                <div className="space-y-3">
                  {topDepts.map(([dept, count], idx) => (
                    <div key={idx} className="flex items-center">
                      <div className="w-full">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-700 dark:text-gray-300 font-medium truncate pr-4" title={dept}>{dept}</span>
                          <span className="text-gray-500 dark:text-gray-400">{count}</span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
                          <div 
                            className="h-1.5 rounded-full" 
                            style={{ 
                              width: `${(count / topDepts[0][1]) * 100}%`,
                              backgroundColor: colors.primary 
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {topDepts.length === 0 && <div className="text-sm text-gray-500 italic">Chưa có dữ liệu</div>}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Top Chức Vụ</h4>
                <div className="flex flex-wrap gap-2">
                  {topPositions.map(([pos, count], idx) => (
                    <span key={idx} className={`px-3 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text} border ${colors.border}`}>
                      {pos} <span className="opacity-75 ml-1">({count})</span>
                    </span>
                  ))}
                  {topPositions.length === 0 && <div className="text-sm text-gray-500 italic">Chưa có dữ liệu</div>}
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-200 dark:border-gray-700 text-center">
              <button 
                onClick={() => {
                  dispatch({ type: 'SET_FILTERS', payload: { group: group.groupName } });
                  dispatch({ type: 'SET_CURRENT_PAGE', payload: 'datatable' });
                }}
                className={`text-sm font-medium hover:underline ${colors.text}`}
              >
                Xem chi tiết danh sách
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
