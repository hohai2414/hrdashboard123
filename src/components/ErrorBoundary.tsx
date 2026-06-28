import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    // Reset data and go to dashboard
    localStorage.removeItem('hr-dashboard-data');
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl max-w-md w-full text-center border border-gray-200 dark:border-gray-700">
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} />
            </div>
            
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Đã có lỗi xảy ra</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Xin lỗi, ứng dụng gặp sự cố không mong muốn. Dữ liệu của bạn có thể không hiển thị đúng cách.
            </p>
            
            {this.state.error && (
              <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded p-3 mb-6 text-left overflow-auto max-h-32 text-xs text-red-800 dark:text-red-400 font-mono">
                {this.state.error.message}
              </div>
            )}
            
            <button
              onClick={this.handleReset}
              className="w-full flex items-center justify-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors"
            >
              <RefreshCw size={20} className="mr-2" />
              Khôi phục và Tải lại
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
