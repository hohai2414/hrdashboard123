import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Settings as SettingsIcon, Trash2, Key, Moon, Sun, Info } from 'lucide-react';

export function Settings() {
  const { state, dispatch } = useApp();
  const [apiKey, setApiKey] = useState(state.geminiApiKey);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveApiKey = () => {
    dispatch({ type: 'SET_GEMINI_API_KEY', payload: apiKey });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleReset = () => {
    dispatch({ type: 'RESET_DATA' });
    dispatch({ type: 'SET_CURRENT_PAGE', payload: 'upload' });
    setShowConfirmReset(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
          <SettingsIcon size={24} className="text-gray-500 mr-3" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Cài đặt hệ thống</h2>
        </div>

        <div className="space-y-8">
          {/* API Key Settings */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center">
              <Key size={16} className="mr-2 text-indigo-500" />
              Cấu hình AI (Google Gemini)
            </h3>
            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Để sử dụng tính năng tạo báo cáo tự động, bạn cần cung cấp API Key của Google Gemini.
                Key này được lưu trữ an toàn trong trình duyệt của bạn (localStorage).
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <button
                  onClick={handleSaveApiKey}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors whitespace-nowrap"
                >
                  Lưu thay đổi
                </button>
              </div>
              {saveSuccess && (
                <p className="text-green-600 dark:text-green-400 text-sm mt-2">Đã lưu API Key thành công!</p>
              )}
            </div>
          </section>

          {/* Appearance */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center">
              <Sun size={16} className="mr-2 text-amber-500" />
              Giao diện
            </h3>
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Chế độ tối (Dark Mode)</p>
                <p className="text-sm text-gray-500">Chuyển đổi giữa giao diện sáng và tối</p>
              </div>
              <button
                onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                  state.darkMode ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    state.darkMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Data Management */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center">
              <Trash2 size={16} className="mr-2 text-red-500" />
              Quản lý dữ liệu
            </h3>
            <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-900/30">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-red-800 dark:text-red-400">Xóa dữ liệu hiện tại</p>
                  <p className="text-sm text-red-600 dark:text-red-300">
                    Xóa tất cả dữ liệu từ file Excel đã tải lên và tải lại dữ liệu Demo.
                  </p>
                </div>
                {!showConfirmReset ? (
                  <button
                    onClick={() => setShowConfirmReset(true)}
                    className="px-4 py-2 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-400 rounded-lg font-medium transition-colors whitespace-nowrap"
                  >
                    Reset dữ liệu
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleReset}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors whitespace-nowrap"
                    >
                      Xác nhận xóa
                    </button>
                    <button
                      onClick={() => setShowConfirmReset(false)}
                      className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg font-medium transition-colors whitespace-nowrap"
                    >
                      Hủy
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* About */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center">
              <Info size={16} className="mr-2 text-blue-500" />
              Thông tin ứng dụng
            </h3>
            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-gray-500 dark:text-gray-400">Phiên bản:</div>
                <div className="font-medium text-gray-900 dark:text-white">1.0.0</div>
                <div className="text-gray-500 dark:text-gray-400">Công nghệ:</div>
                <div className="font-medium text-gray-900 dark:text-white">React, TailwindCSS, Vite</div>
                <div className="text-gray-500 dark:text-gray-400">Xử lý dữ liệu:</div>
                <div className="font-medium text-gray-900 dark:text-white">SheetJS (xlsx), Fuse.js</div>
                <div className="text-gray-500 dark:text-gray-400">AI Engine:</div>
                <div className="font-medium text-gray-900 dark:text-white">Google Gemini 2.0 Flash</div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
