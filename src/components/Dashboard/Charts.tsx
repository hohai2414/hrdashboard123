import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ALL_GROUPS, UNCLASSIFIED_GROUP, GROUP_COLORS } from '../../constants/groups';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

export function Charts() {
  const { state } = useApp();

  const chartData = useMemo(() => {
    if (!state.hasData || state.sheets.length === 0) return null;

    const sheet = state.sheets[state.activeSheet];
    const deptCol = state.detectedDeptColumn;
    
    if (!deptCol) return null;

    const deptCounts: Record<string, number> = {};
    let businessCount = 0;
    let techCount = 0;
    let unclassifiedCount = 0;

    sheet.rows.forEach(row => {
      const dept = String(row[deptCol] || '');
      if (!dept) return;

      deptCounts[dept] = (deptCounts[dept] || 0) + 1;

      const mapping = state.mappings.find(m => m.department === dept);
      if (mapping) {
        if (mapping.mappedGroup === ALL_GROUPS[0].groupName) businessCount++;
        else if (mapping.mappedGroup === ALL_GROUPS[1].groupName) techCount++;
        else unclassifiedCount++;
      } else {
        unclassifiedCount++;
      }
    });

    const barData = Object.entries(deptCounts)
      .map(([name, count]) => ({
        name,
        count,
        group: state.mappings.find(m => m.department === name)?.mappedGroup || UNCLASSIFIED_GROUP
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Top 10 departments

    const pieData = [
      { name: ALL_GROUPS[0].groupName, value: businessCount, color: GROUP_COLORS[ALL_GROUPS[0].groupName].primary },
      { name: ALL_GROUPS[1].groupName, value: techCount, color: GROUP_COLORS[ALL_GROUPS[1].groupName].primary },
    ];
    if (unclassifiedCount > 0) {
      pieData.push({ name: UNCLASSIFIED_GROUP, value: unclassifiedCount, color: GROUP_COLORS[UNCLASSIFIED_GROUP].primary });
    }

    return { barData, pieData };
  }, [state.sheets, state.activeSheet, state.mappings, state.detectedDeptColumn, state.hasData]);

  if (!chartData) return null;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 shadow-lg rounded-lg">
          <p className="font-medium text-gray-900 dark:text-white mb-1">{label || payload[0].name}</p>
          <p className="text-indigo-600 dark:text-indigo-400">
            Số lượng: <span className="font-bold">{payload[0].value}</span> nhân sự
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      {/* Bar Chart */}
      <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Top 10 Bộ phận đông nhân sự nhất</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData.barData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={state.darkMode ? '#374151' : '#e5e7eb'} />
              <XAxis type="number" stroke={state.darkMode ? '#9ca3af' : '#6b7280'} />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={150} 
                tick={{ fontSize: 12 }} 
                stroke={state.darkMode ? '#9ca3af' : '#6b7280'}
                tickFormatter={(value) => value.length > 20 ? value.substring(0, 20) + '...' : value}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {chartData.barData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={GROUP_COLORS[entry.group]?.primary || '#9ca3af'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Donut Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Tỷ trọng nhân sự</h3>
        <div className="h-64 w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData.pieData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none flex-col">
            <span className="text-3xl font-bold text-gray-800 dark:text-white">
              {chartData.pieData.reduce((acc, curr) => acc + curr.value, 0)}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">Nhân sự</span>
          </div>
        </div>
        
        <div className="mt-2 space-y-2">
          {chartData.pieData.map((entry, index) => (
            <div key={index} className="flex items-center justify-between text-sm">
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: entry.color }}></div>
                <span className="text-gray-600 dark:text-gray-300 truncate max-w-[150px]" title={entry.name}>
                  {entry.name}
                </span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
