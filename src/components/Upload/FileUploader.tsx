import React, { useCallback, useState } from 'react';
import { UploadCloud, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useExcelParser } from '../../hooks/useExcelParser';
import { useFuzzyMapping } from '../../hooks/useFuzzyMapping';

export function FileUploader() {
  const [isDragging, setIsDragging] = useState(false);
  const { state, dispatch } = useApp();
  const { parseFile } = useExcelParser();
  const { mapDepartments } = useFuzzyMapping();

  const handleFile = useCallback(async (file: File) => {
    // Validate file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];
    
    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls|csv)$/i)) {
      dispatch({ type: 'SET_ERROR', payload: 'Vui lòng chọn file Excel (.xlsx, .xls) hoặc CSV.' });
      return;
    }

    // Validate size (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      dispatch({ type: 'SET_ERROR', payload: 'File quá lớn. Vui lòng chọn file dưới 20MB.' });
      return;
    }

    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const { sheets, detectedColumns } = await parseFile(file);
      
      dispatch({ type: 'SET_SHEETS', payload: sheets });
      dispatch({ type: 'SET_ACTIVE_SHEET', payload: 0 });
      dispatch({ 
        type: 'SET_DETECTED_COLUMNS', 
        payload: {
          detectedDeptColumn: detectedColumns.dept,
          detectedNameColumn: detectedColumns.name,
          detectedPositionColumn: detectedColumns.position,
          detectedEducationColumn: detectedColumns.education,
          detectedStatusColumn: detectedColumns.status,
          detectedDateColumn: detectedColumns.date
        }
      });
      
      // Auto map departments if we found a department column in the first sheet
      if (detectedColumns.dept && sheets.length > 0 && sheets[0].rows.length > 0) {
        const deptCol = detectedColumns.dept;
        const uniqueDepts = Array.from(
          new Set(
            sheets[0].rows
              .map(row => row[deptCol])
              .filter(Boolean)
              .map(String)
          )
        );
        
        const mappings = mapDepartments(uniqueDepts);
        dispatch({ type: 'SET_MAPPINGS', payload: mappings });
      }
      
      dispatch({ type: 'SET_CURRENT_PAGE', payload: 'dashboard' });
      
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err instanceof Error ? err.message : 'Đã có lỗi xảy ra khi đọc file' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [dispatch, parseFile, mapDepartments]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const onFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  }, [handleFile]);

  return (
    <div className="w-full max-w-3xl mx-auto mt-10">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Upload File Dữ Liệu</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Kéo thả file Excel nhân sự của bạn vào đây để hệ thống tự động phân tích
        </p>
      </div>

      {state.error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-r-lg flex items-start">
          <AlertCircle className="text-red-500 mr-3 mt-0.5 flex-shrink-0" size={20} />
          <div>
            <h3 className="text-red-800 dark:text-red-400 font-medium">Lỗi tải file</h3>
            <p className="text-red-700 dark:text-red-300 text-sm mt-1">{state.error}</p>
          </div>
        </div>
      )}

      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl transition-all ${
          isDragging 
            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
            : 'border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 pointer-events-none">
          {state.isLoading ? (
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 dark:border-indigo-400 mb-4"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Đang xử lý dữ liệu...</p>
            </div>
          ) : (
            <>
              <div className="p-4 bg-indigo-100 dark:bg-indigo-900/30 rounded-full mb-4">
                <FileSpreadsheet className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
              </div>
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">Nhấn để chọn file</span> hoặc kéo thả vào đây
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500">
                Hỗ trợ định dạng .XLSX, .XLS, .CSV (Max 20MB)
              </p>
            </>
          )}
        </div>
        <input 
          id="dropzone-file" 
          type="file" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
          accept=".xlsx, .xls, .csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
          onChange={onFileInput}
          disabled={state.isLoading}
        />
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-3">
            <span className="text-blue-600 dark:text-blue-400 font-bold">1</span>
          </div>
          <h3 className="font-medium text-gray-900 dark:text-white mb-1">Upload File</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Hệ thống hỗ trợ đọc các định dạng Excel phổ biến.</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mb-3">
            <span className="text-indigo-600 dark:text-indigo-400 font-bold">2</span>
          </div>
          <h3 className="font-medium text-gray-900 dark:text-white mb-1">Tự động phân tích</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Nhận diện các cột dữ liệu và phân loại phòng ban bằng AI.</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-3">
            <span className="text-green-600 dark:text-green-400 font-bold">3</span>
          </div>
          <h3 className="font-medium text-gray-900 dark:text-white mb-1">Khám phá Dashboard</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Tương tác với biểu đồ và xuất báo cáo tự động.</p>
        </div>
      </div>
    </div>
  );
}
