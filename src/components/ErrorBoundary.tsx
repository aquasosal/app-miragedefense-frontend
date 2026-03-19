import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string | null;
}

class ErrorBoundary extends Component<Props, State> {
  private retryCount = 0;
  private maxRetries = 3;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Generate unique error ID for tracking
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return {
      hasError: true,
      error,
      errorId,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });

    // Log error details
    this.logError(error, errorInfo);

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  private logError = (error: Error, errorInfo: ErrorInfo) => {
    const errorDetails = {
      errorId: this.state.errorId,
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: localStorage.getItem('miragedefense_user_info') ?
        JSON.parse(localStorage.getItem('miragedefense_user_info') || '{}').id : 'anonymous',
    };

    // Log to console in development
    if (import.meta.env.MODE === 'development') {
      console.group('🚨 Error Boundary Caught an Error');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Error Details:', errorDetails);
      console.groupEnd();
    }
  };

  private handleRetry = () => {
    if (this.retryCount < this.maxRetries) {
      this.retryCount++;
      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
        errorId: null,
      });
    } else {
      // Max retries reached, reload page
      window.location.reload();
    }
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private copyErrorDetails = () => {
    const errorDetails = {
      errorId: this.state.errorId,
      message: this.state.error?.message,
      stack: this.state.error?.stack,
      timestamp: new Date().toISOString(),
    };

    navigator.clipboard.writeText(JSON.stringify(errorDetails, null, 2))
      .then(() => {
        alert('오류 정보가 클립보드에 복사되었습니다.');
      })
      .catch(() => {
        alert('클립보드 복사에 실패했습니다.');
      });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="max-w-lg w-full">
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              {/* Error Icon */}
              <div className="w-16 h-16 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>

              {/* Error Title */}
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                앗! 문제가 발생했습니다
              </h1>

              {/* Error Description */}
              <p className="text-gray-600 mb-6">
                예상치 못한 오류가 발생했습니다. 잠시 후 다시 시도하거나 페이지를 새로고침해 주세요.
              </p>

              {/* Error ID for support */}
              {this.state.errorId && (
                <div className="bg-gray-100 rounded-lg p-3 mb-6">
                  <p className="text-sm text-gray-600">
                    오류 ID: <code className="font-mono text-xs">{this.state.errorId}</code>
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                {this.retryCount < this.maxRetries ? (
                  <button
                    onClick={this.handleRetry}
                    className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>다시 시도 ({this.maxRetries - this.retryCount}회 남음)</span>
                  </button>
                ) : (
                  <button
                    onClick={this.handleReload}
                    className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>페이지 새로고침</span>
                  </button>
                )}

                <button
                  onClick={this.handleGoHome}
                  className="w-full bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Home className="w-4 h-4" />
                  <span>홈으로 이동</span>
                </button>

                {/* Development mode: Show error details */}
                {import.meta.env.MODE === 'development' && (
                  <details className="mt-6 text-left">
                    <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 flex items-center space-x-1">
                      <Bug className="w-4 h-4" />
                      <span>개발자 정보 (클릭하여 펼치기)</span>
                    </summary>
                    <div className="mt-3 p-4 bg-gray-100 rounded-lg">
                      <div className="space-y-2">
                        <div>
                          <h4 className="font-medium text-gray-900">Error:</h4>
                          <pre className="text-xs text-red-600 whitespace-pre-wrap">
                            {this.state.error?.message}
                          </pre>
                        </div>
                        {this.state.error?.stack && (
                          <div>
                            <h4 className="font-medium text-gray-900">Stack Trace:</h4>
                            <pre className="text-xs text-gray-600 whitespace-pre-wrap max-h-32 overflow-y-auto">
                              {this.state.error.stack}
                            </pre>
                          </div>
                        )}
                        <button
                          onClick={this.copyErrorDetails}
                          className="mt-2 text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded hover:bg-gray-300"
                        >
                          오류 정보 복사
                        </button>
                      </div>
                    </div>
                  </details>
                )}
              </div>

              {/* Support Info */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  문제가 지속될 경우{' '}
                  <a
                    href="mailto:support@miragedefense.com"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    고객지원팀
                  </a>
                  에 문의해 주세요.
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

// HOC for wrapping components with error boundary
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  options?: {
    fallback?: ReactNode;
    onError?: (error: Error, errorInfo: ErrorInfo) => void;
  }
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary fallback={options?.fallback} onError={options?.onError}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
};