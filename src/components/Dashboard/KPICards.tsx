import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Users, Briefcase, Building2, TrendingUp } from 'lucide-react';
import { GROUP_COLORS, ALL_GROUPS, UNCLASSIFIED_GROUP } from '../../constants/groups';

export function KPICards() {
  const { state } = useApp();

  const kpiData = useMemo(() => {
    if (!state.hasData || state.sheets.length === 0) return null;

    const sheet = state.sheets[state.activeSheet];
    const deptCol = state.detectedDeptColumn;
    
    if (!deptCol) return null;

    let total = 0;
    let businessCount = 0;
    let techCount = 0;
    let unclassifiedCount = 0;
    const departments = new Set<string>();

    sheet.rows.forEach(row => {
      const dept = String(row[deptCol] || '');
      if (!dept) return;

      total++;
      departments.add(dept);

      const mapping = state.mappings.find(m => m.department === dept);
      if (mapping) {
        if (mapping.mappedGroup === ALL_GROUPS[0].groupName) businessCount++;
        else if (mapping.mappedGroup === ALL_GROUPS[1].groupName) techCount++;
        else unclassifiedCount++;
      } else {
        unclassifiedCount++;
      }
    });

    return {
      total,
      businessCount,
      techCount,
      unclassifiedCount,
      deptCount: departments.size
    };
  }, [state.sheets, state.activeSheet, state.mappings, state.detectedDeptColumn, state.hasData]);

  if (!kpiData) return null;

  const businessPercent = kpiData.total > 0 ? Math.round((kpiData.businessCount / kpiData.total) * 100) : 0;
  const techPercent = kpiData.total > 0 ? Math.round((kpiData.techCount / kpiData.total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Total Employees */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 dark:bg-blue-900/20 rounded-full transition-transform group-hover:scale-110"></div>
        <div className="relative flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Tổng nhân sự</p>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{kpiData.total}</h3>
          </div>
          <div className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-lg">
            <Users size={24} />
          </div>
        </div>
        <div className="mt-4 flex items-center text-sm">
          <span className="text-green-500 flex items-center font-medium">
            <TrendingUp size={16} className="mr-1" />
            100%
          </span>
          <span className="text-gray-400 dark:text-gray-500 ml-2">Đã tải dữ liệu</span>
        </div>
      </div>

      {/* Business Group */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
        <div className={`absolute -right-4 -top-4 w-24 h-24 ${GROUP_COLORS[ALL_GROUPS[0].groupName].bg} rounded-full transition-transform group-hover:scale-110`}></div>
        <div className="relative flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Kinh Doanh & SP</p>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{kpiData.businessCount}</h3>
          </div>
          <div className={`p-2 ${GROUP_COLORS[ALL_GROUPS[0].groupName].bg} ${GROUP_COLORS[ALL_GROUPS[0].groupName].text} rounded-lg`}>
            <Briefcase size={24} />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between w-full">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mr-3">
            <div className={`h-1.5 rounded-full bg-indigo-500`} style={{ width: `${businessPercent}%` }}></div>
          </div>
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{businessPercent}%</span>
        </div>
      </div>

      {/* Tech Group */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
        <div className={`absolute -right-4 -top-4 w-24 h-24 ${GROUP_COLORS[ALL_GROUPS[1].groupName].bg} rounded-full transition-transform group-hover:scale-110`}></div>
        <div className="relative flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Kỹ Thuật & Vận Hành</p>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{kpiData.techCount}</h3>
          </div>
          <div className={`p-2 ${GROUP_COLORS[ALL_GROUPS[1].groupName].bg} ${GROUP_COLORS[ALL_GROUPS[1].groupName].text} rounded-lg`}>
            <TrendingUp size={24} />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between w-full">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mr-3">
            <div className={`h-1.5 rounded-full bg-cyan-500`} style={{ width: `${techPercent}%` }}></div>
          </div>
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{techPercent}%</span>
        </div>
      </div>

      {/* Departments */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-purple-50 dark:bg-purple-900/20 rounded-full transition-transform group-hover:scale-110"></div>
        <div className="relative flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Số phòng ban</p>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{kpiData.deptCount}</h3>
          </div>
          <div className="p-2 bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-lg">
            <Building2 size={24} />
          </div>
        </div>
        {kpiData.unclassifiedCount > 0 ? (
          <div className="mt-4 text-sm text-amber-500 font-medium flex items-center">
            {kpiData.unclassifiedCount} chưa phân loại
          </div>
        ) : (
          <div className="mt-4 text-sm text-green-500 font-medium flex items-center">
            Đã phân loại 100%
          </div>
        )}
      </div>
    </div>
  );
}
