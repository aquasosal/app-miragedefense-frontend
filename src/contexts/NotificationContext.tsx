import React, { createContext, useContext, useCallback } from 'react';
import toast, { Toaster, type ToastOptions } from 'react-hot-toast';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

// Custom toast component for consistent styling
const CustomToast = ({
  type,
  message,
  onDismiss
}: {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  onDismiss: () => void;
}) => {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-500" />,
    error: <AlertCircle className="w-5 h-5 text-red-500" />,
    info: <Info className="w-5 h-5 text-blue-500" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
  };

  const bgColors = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200',
    warning: 'bg-yellow-50 border-yellow-200',
  };

  return (
    <div className={`flex items-center space-x-3 p-4 rounded-lg border ${bgColors[type]} shadow-lg min-w-[300px] max-w-[500px]`}>
      {icons[type]}
      <span className="flex-1 text-sm font-medium text-gray-900">{message}</span>
      <button
        onClick={onDismiss}
        className="text-gray-400 hover:text-gray-600 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

// Notification types
export interface NotificationOptions extends Omit<ToastOptions, 'icon'> {
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// API response notification options
export interface ApiNotificationOptions {
  successMessage?: string;
  errorMessage?: string;
  loadingMessage?: string;
  showSuccess?: boolean;
  showError?: boolean;
}

interface NotificationContextType {
  // Basic notifications
  success: (message: string, options?: NotificationOptions) => string;
  error: (message: string, options?: NotificationOptions) => string;
  info: (message: string, options?: NotificationOptions) => string;
  warning: (message: string, options?: NotificationOptions) => string;

  // Advanced notifications
  loading: (message: string, options?: NotificationOptions) => string;
  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
    },
    options?: NotificationOptions
  ) => Promise<T>;

  // API helpers
  apiSuccess: (message: string, options?: NotificationOptions) => void;
  apiError: (error: any, fallbackMessage?: string) => void;

  // Management
  dismiss: (toastId: string) => void;
  dismissAll: () => void;

  // Auto notification for API responses
  handleApiResponse: <T>(
    promise: Promise<T>,
    options?: ApiNotificationOptions
  ) => Promise<T>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

interface NotificationProviderProps {
  children: React.ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  // Basic notification functions
  const success = useCallback((message: string, options?: NotificationOptions) => {
    return toast.custom((t) => (
      <CustomToast
        type="success"
        message={message}
        onDismiss={() => toast.dismiss(t.id)}
      />
    ), {
      duration: 4000,
      ...options,
    });
  }, []);

  const error = useCallback((message: string, options?: NotificationOptions) => {
    return toast.custom((t) => (
      <CustomToast
        type="error"
        message={message}
        onDismiss={() => toast.dismiss(t.id)}
      />
    ), {
      duration: 6000,
      ...options,
    });
  }, []);

  const info = useCallback((message: string, options?: NotificationOptions) => {
    return toast.custom((t) => (
      <CustomToast
        type="info"
        message={message}
        onDismiss={() => toast.dismiss(t.id)}
      />
    ), {
      duration: 4000,
      ...options,
    });
  }, []);

  const warning = useCallback((message: string, options?: NotificationOptions) => {
    return toast.custom((t) => (
      <CustomToast
        type="warning"
        message={message}
        onDismiss={() => toast.dismiss(t.id)}
      />
    ), {
      duration: 5000,
      ...options,
    });
  }, []);

  const loading = useCallback((message: string, options?: NotificationOptions) => {
    return toast.loading(message, {
      style: {
        background: '#f3f4f6',
        color: '#374151',
        border: '1px solid #d1d5db',
      },
      ...options,
    });
  }, []);

  const promise = useCallback(<T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
    },
    options?: NotificationOptions
  ) => {
    return toast.promise(promise, messages, {
      style: {
        background: '#ffffff',
        color: '#374151',
        border: '1px solid #d1d5db',
      },
      ...options,
    });
  }, []);

  // API helper functions
  const apiSuccess = useCallback((message: string, options?: NotificationOptions) => {
    success(message, options);
  }, [success]);

  const apiError = useCallback((err: any, fallbackMessage = '작업 중 오류가 발생했습니다.') => {
    let errorMessage = fallbackMessage;

    if (err?.response?.data?.message) {
      errorMessage = err.response.data.message;
    } else if (err?.message) {
      errorMessage = err.message;
    } else if (typeof err === 'string') {
      errorMessage = err;
    }

    error(errorMessage);
  }, [error]);

  // Auto handle API responses
  const handleApiResponse = useCallback(async <T,>(
    promise: Promise<T>,
    options?: ApiNotificationOptions
  ): Promise<T> => {
    const {
      successMessage,
      errorMessage = '작업 중 오류가 발생했습니다.',
      loadingMessage,
      showSuccess = true,
      showError = true,
    } = options || {};

    let loadingToast: string | undefined;

    try {
      if (loadingMessage) {
        loadingToast = loading(loadingMessage);
      }

      const result = await promise;

      if (loadingToast) {
        toast.dismiss(loadingToast);
      }

      if (showSuccess && successMessage) {
        success(successMessage);
      }

      return result;
    } catch (err) {
      if (loadingToast) {
        toast.dismiss(loadingToast);
      }

      if (showError) {
        apiError(err, errorMessage);
      }

      throw err;
    }
  }, [loading, success, apiError]);

  // Management functions
  const dismiss = useCallback((toastId: string) => {
    toast.dismiss(toastId);
  }, []);

  const dismissAll = useCallback(() => {
    toast.dismiss();
  }, []);

  const contextValue: NotificationContextType = {
    success,
    error,
    info,
    warning,
    loading,
    promise,
    apiSuccess,
    apiError,
    dismiss,
    dismissAll,
    handleApiResponse,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      <Toaster
        position="top-right"
        gutter={8}
        containerStyle={{
          top: 20,
          right: 20,
        }}
        toastOptions={{
          duration: 4000,
          style: {
            background: '#ffffff',
            color: '#374151',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '14px',
          },
        }}
      />
    </NotificationContext.Provider>
  );
};

// Custom hook to use notifications
export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }

  return context;
};

// Convenience hooks for specific notification types
export const useApiNotification = () => {
  const { handleApiResponse, apiSuccess, apiError } = useNotification();

  return {
    handleApiResponse,
    apiSuccess,
    apiError,
  };
};

// HOC for automatic API error handling
export const withNotification = <P extends object>(
  Component: React.ComponentType<P>
) => {
  const WrappedComponent = (props: P) => (
    <NotificationProvider>
      <Component {...props} />
    </NotificationProvider>
  );

  WrappedComponent.displayName = `withNotification(${Component.displayName || Component.name})`;

  return WrappedComponent;
};

// Utility function for quick notifications outside React components
export const notify = {
  success: (message: string) => toast.success(message),
  error: (message: string) => toast.error(message),
  info: (message: string) => toast(message),
  warning: (message: string) => toast(message, { icon: '⚠️' }),
};