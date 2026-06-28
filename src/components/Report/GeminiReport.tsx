import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { generateGeminiReport } from '../../utils/geminiApi';
import { ALL_GROUPS, UNCLASSIFIED_GROUP } from '../../constants/groups';
import { Bot, Key, FileText, Copy, Download, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

export function GeminiReport() {
  const { state, dispatch } = useApp();
  const [apiKey, setApiKey] = useState(state.geminiApiKey);
  const [report, setReport] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const reportData = useMemo(() => {
    if (!state.hasData || state.sheets.length === 0) return null;

    const sheet = state.sheets[state.activeSheet];
    const { detectedDeptColumn, detectedPositionColumn, detectedEducationColumn, detectedStatusColumn } = state;
    
    if (!detectedDeptColumn) return null;

    const deptCounts: Record<string, number> = {};
    const posCounts: Record<string, number> = {};
    const eduCounts: Record<string, number> = {};
    const statusCounts: Record<string, number> = {};
    
    let businessCount = 0;
    let techCount = 0;
    let unclassifiedCount = 0;

    sheet.rows.forEach(row => {
      const dept = String(row[detectedDeptColumn] || '');
      if (!dept) return;

      deptCounts[dept] = (deptCounts[dept] || 0) + 1;

      if (detectedPositionColumn) {
        const pos = String(row[detectedPositionColumn] || 'Chưa rõ');
        posCounts[pos] = (posCounts[pos] || 0) + 1;
      }

      if (detectedEducationColumn) {
        const edu = String(row[detectedEducationColumn] || 'Chưa rõ');
        eduCounts[edu] = (eduCounts[edu] || 0) + 1;
      }

      if (detectedStatusColumn) {
        const status = String(row[detectedStatusColumn] || 'Chưa rõ');
        statusCounts[status] = (statusCounts[status] || 0) + 1;
      }

      const mapping = state.mappings.find(m => m.department === dept);
      if (mapping) {
        if (mapping.mappedGroup === ALL_GROUPS[0].groupName) businessCount++;
        else if (mapping.mappedGroup === ALL_GROUPS[1].groupName) techCount++;
        else unclassifiedCount++;
      } else {
        unclassifiedCount++;
      }
    });

    const sortedDepts = Object.entries(deptCounts).sort((a, b) => b[1] - a[1]);

    return {
      kpiData: {
        totalEmployees: sheet.rows.length,
        groupCounts: {
          [ALL_GROUPS[0].groupName]: businessCount,
          [ALL_GROUPS[1].groupName]: techCount,
          [UNCLASSIFIED_GROUP]: unclassifiedCount
        },
        departmentCounts: deptCounts,
        positionCounts: posCounts,
        educationCounts: eduCounts,
        statusCounts: statusCounts
      },
      mappings: state.mappings,
      businessGroupCount: businessCount,
      techGroupCount: techCount,
      unclassifiedCount: unclassifiedCount,
      totalDepartments: Object.keys(deptCounts).length,
      topDepartments: sortedDepts.slice(0, 5).map(([name, count]) => ({ name, count })),
      bottomDepartments: sortedDepts.slice(-5).reverse().map(([name, count]) => ({ name, count })),
      positionDistribution: posCounts,
      educationDistribution: eduCounts,
      statusDistribution: statusCounts
    };
  }, [state.sheets, state.activeSheet, state.mappings, state.hasData, state.detectedDeptColumn, state.detectedPositionColumn, state.detectedEducationColumn, state.detectedStatusColumn]);

  const saveApiKey = () => {
    dispatch({ type: 'SET_GEMINI_API_KEY', payload: apiKey });
  };

  const handleGenerate = async () => {
    if (!state.geminiApiKey) {
      setError('Vui lòng nhập Google Gemini API Key để tạo báo cáo.');
      return;
    }

    if (!reportData) {
      setError('Không có đủ dữ liệu để tạo báo cáo.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const generatedReport = await generateGeminiReport(state.geminiApiKey, reportData);
      setReport(generatedReport);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã có lỗi xảy ra khi tạo báo cáo.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!report) return;
    navigator.clipboard.writeText(report).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = () => {
    if (!report) return;
    const blob = new Blob([report], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bao_cao_nhan_su_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Convert markdown-like text to basic HTML for preview
  const formatReport = (text: string) => {
    return text
      .replace(/^### (.*$)/gim, '<h4 class="text-lg font-bold mt-4 mb-2 text-gray-800 dark:text-gray-200">$1</h4>')
      .replace(/^## (.*$)/gim, '<h3 class="text-xl font-bold mt-6 mb-3 text-indigo-700 dark:text-indigo-400 border-b border-gray-200 dark:border-gray-700 pb-2">$1</h3>')
      .replace(/^# (.*$)/gim, '<h2 class="text-2xl font-bold mt-2 mb-4 text-center text-gray-900 dark:text-white">$1</h2>')
      .replace(/\\*\\*(.*?)\\*\\*/gim, '<strong>$1</strong>')
      .replace(/\\*(.*?)\\*/gim, '<em>$1</em>')
      .replace(/^\\- (.*$)/gim, '<li class="ml-4 mb-1 list-disc">$1</li>')
      .replace(/\\n/g, '<br/>');
  };

  if (!state.hasData) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-center">
        <Bot size={48} className="text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Chưa có dữ liệu</h3>
        <p className="text-gray-500 dark:text-gray-400">Vui lòng tải lên file Excel trước khi tạo báo cáo AI.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-start mb-6">
          <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400 mr-4">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Báo cáo Phân tích AI</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
              Sử dụng Google Gemini AI để tự động phân tích dữ liệu nhân sự và xuất ra báo cáo chuyên sâu. Dữ liệu gửi đi chỉ bao gồm các con số tổng hợp, không chứa thông tin cá nhân.
            </p>
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700 mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Google Gemini API Key
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={saveApiKey}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg font-medium transition-colors whitespace-nowrap"
            >
              Lưu Key
            </button>
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !state.geminiApiKey}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:bg-indigo-400 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed flex items-center justify-center whitespace-nowrap"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={18} className="animate-spin mr-2" />
                  Đang phân tích...
                </>
              ) : (
                <>
                  <FileText size={18} className="mr-2" />
                  Tạo Báo Cáo
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            API Key được lưu an toàn trong trình duyệt của bạn và không gửi đi bất cứ đâu khác ngoài Google.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start">
            <AlertCircle className="text-red-500 mr-3 mt-0.5 flex-shrink-0" size={20} />
            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
          </div>
        )}

        {report && (
          <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-4 border-b border-gray-200 dark:border-gray-700 pb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Kết quả phân tích</h3>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center px-3 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded text-sm font-medium transition-colors"
                >
                  {copied ? <CheckCircle2 size={16} className="mr-1.5 text-green-500" /> : <Copy size={16} className="mr-1.5" />}
                  {copied ? 'Đã copy' : 'Copy'}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/50 rounded text-sm font-medium transition-colors"
                >
                  <Download size={16} className="mr-1.5" />
                  Tải .md
                </button>
              </div>
            </div>
            
            <div 
              className="prose prose-sm sm:prose lg:prose-lg dark:prose-invert max-w-none bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl border border-gray-200 dark:border-gray-700"
              dangerouslySetInnerHTML={{ __html: formatReport(report) }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
