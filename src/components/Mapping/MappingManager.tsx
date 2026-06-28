import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ALL_GROUPS, UNCLASSIFIED_GROUP, GROUP_COLORS } from '../../constants/groups';
import { AlertTriangle, CheckCircle, Edit2, Search } from 'lucide-react';

export function MappingManager() {
  const { state, dispatch } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const handleGroupChange = (department: string, newGroup: string) => {
    dispatch({
      type: 'UPDATE_MAPPING',
      payload: { department, newGroup }
    });
  };

  const filteredMappings = state.mappings.filter(m => 
    m.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.mappedGroup.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Nhóm theo group để hiển thị
  const groupedMappings = {
    [ALL_GROUPS[0].groupName]: filteredMappings.filter(m => m.mappedGroup === ALL_GROUPS[0].groupName),
    [ALL_GROUPS[1].groupName]: filteredMappings.filter(m => m.mappedGroup === ALL_GROUPS[1].groupName),
    [UNCLASSIFIED_GROUP]: filteredMappings.filter(m => m.mappedGroup === UNCLASSIFIED_GROUP),
  };

  const unclassifiedCount = groupedMappings[UNCLASSIFIED_GROUP].length;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Phân loại Phòng ban</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
              Hệ thống tự động phân loại các phòng ban vào 2 nhóm chính. Bạn có thể điều chỉnh thủ công nếu cần.
            </p>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm phòng ban..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full md:w-64 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
            />
          </div>
        </div>

        {unclassifiedCount > 0 && (
          <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 rounded-r-lg flex items-start">
            <AlertTriangle className="text-amber-500 mr-3 mt-0.5 flex-shrink-0" size={20} />
            <div>
              <h3 className="text-amber-800 dark:text-amber-400 font-medium">Cần chú ý</h3>
              <p className="text-amber-700 dark:text-amber-300 text-sm mt-1">
                Có {unclassifiedCount} phòng ban chưa được phân loại. Vui lòng chọn nhóm phù hợp để dữ liệu hiển thị đầy đủ trên Dashboard.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cột 1: Phát Triển Kinh Doanh */}
          <div className="flex flex-col h-full">
            <div className={`p-3 rounded-t-lg border-b-2 font-medium flex justify-between items-center bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-500`}>
              <span>Phát Triển Kinh Doanh & Sản Phẩm</span>
              <span className="bg-indigo-200 dark:bg-indigo-800 px-2 py-0.5 rounded-full text-xs">
                {groupedMappings[ALL_GROUPS[0].groupName].length}
              </span>
            </div>
            <div className="flex-1 bg-gray-50 dark:bg-gray-800/50 border border-t-0 border-gray-200 dark:border-gray-700 rounded-b-lg p-3 space-y-2">
              {groupedMappings[ALL_GROUPS[0].groupName].length > 0 ? (
                groupedMappings[ALL_GROUPS[0].groupName].map((mapping) => (
                  <MappingCard key={mapping.department} mapping={mapping} onChange={handleGroupChange} />
                ))
              ) : (
                <div className="text-center py-8 text-gray-400 text-sm italic">Trống</div>
              )}
            </div>
          </div>

          {/* Cột 2: Kỹ Thuật & Vận Hành */}
          <div className="flex flex-col h-full">
            <div className={`p-3 rounded-t-lg border-b-2 font-medium flex justify-between items-center bg-cyan-50 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 border-cyan-500`}>
              <span>Kỹ Thuật & Vận Hành</span>
              <span className="bg-cyan-200 dark:bg-cyan-800 px-2 py-0.5 rounded-full text-xs">
                {groupedMappings[ALL_GROUPS[1].groupName].length}
              </span>
            </div>
            <div className="flex-1 bg-gray-50 dark:bg-gray-800/50 border border-t-0 border-gray-200 dark:border-gray-700 rounded-b-lg p-3 space-y-2">
              {groupedMappings[ALL_GROUPS[1].groupName].length > 0 ? (
                groupedMappings[ALL_GROUPS[1].groupName].map((mapping) => (
                  <MappingCard key={mapping.department} mapping={mapping} onChange={handleGroupChange} />
                ))
              ) : (
                <div className="text-center py-8 text-gray-400 text-sm italic">Trống</div>
              )}
            </div>
          </div>

          {/* Cột 3: Chưa phân loại */}
          <div className="flex flex-col h-full">
            <div className={`p-3 rounded-t-lg border-b-2 font-medium flex justify-between items-center ${
              unclassifiedCount > 0 
                ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-500' 
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-600'
            }`}>
              <span>Chưa phân loại</span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                unclassifiedCount > 0 ? 'bg-amber-200 dark:bg-amber-800' : 'bg-gray-200 dark:bg-gray-700'
              }`}>
                {unclassifiedCount}
              </span>
            </div>
            <div className="flex-1 bg-gray-50 dark:bg-gray-800/50 border border-t-0 border-gray-200 dark:border-gray-700 rounded-b-lg p-3 space-y-2">
              {unclassifiedCount > 0 ? (
                groupedMappings[UNCLASSIFIED_GROUP].map((mapping) => (
                  <MappingCard key={mapping.department} mapping={mapping} onChange={handleGroupChange} isUnclassified />
                ))
              ) : (
                <div className="text-center py-8 text-gray-400 flex flex-col items-center">
                  <CheckCircle size={24} className="text-green-500 mb-2" />
                  <span className="text-sm">Tất cả đã được phân loại</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MappingCard({ mapping, onChange, isUnclassified = false }: { mapping: any, onChange: any, isUnclassified?: boolean }) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className={`bg-white dark:bg-gray-800 p-3 rounded border ${
      isUnclassified ? 'border-amber-200 dark:border-amber-900/50 shadow-sm' : 'border-gray-200 dark:border-gray-700 shadow-sm'
    }`}>
      <div className="flex justify-between items-start mb-2">
        <span className="font-medium text-gray-800 dark:text-gray-200 text-sm" title={mapping.department}>
          {mapping.department}
        </span>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="text-gray-400 hover:text-indigo-500 transition-colors"
          title="Chỉnh sửa nhóm"
        >
          <Edit2 size={14} />
        </button>
      </div>
      
      {!isEditing ? (
        <div className="flex items-center justify-between mt-2">
          {mapping.isManual ? (
            <span className="text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 px-2 py-0.5 rounded">Thủ công</span>
          ) : (
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400" title="Độ tin cậy của AI">
              <span className="mr-1">AI:</span>
              <div className="w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${
                    mapping.confidence > 0.8 ? 'bg-green-500' : 
                    mapping.confidence > 0.5 ? 'bg-yellow-500' : 'bg-red-500'
                  }`} 
                  style={{ width: `${mapping.confidence * 100}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-2">
          <select 
            className="w-full text-xs p-1.5 border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-900 dark:text-indigo-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
            value={mapping.mappedGroup}
            onChange={(e) => {
              onChange(mapping.department, e.target.value);
              setIsEditing(false);
            }}
          >
            <option value={ALL_GROUPS[0].groupName}>{ALL_GROUPS[0].groupName}</option>
            <option value={ALL_GROUPS[1].groupName}>{ALL_GROUPS[1].groupName}</option>
            <option value={UNCLASSIFIED_GROUP}>{UNCLASSIFIED_GROUP}</option>
          </select>
        </div>
      )}
    </div>
  );
}
