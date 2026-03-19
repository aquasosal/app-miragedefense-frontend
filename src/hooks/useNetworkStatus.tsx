import { useState, useEffect, useCallback, useRef } from 'react';
import { useNotification } from '../contexts/NotificationContext';

interface NetworkStatus {
  isOnline: boolean;
  isSlowConnection: boolean;
  connectionType: string;
  downlink: number;
  rtt: number;
}

interface RetryConfig {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

interface NetworkHookOptions {
  enableRetry?: boolean;
  retryConfig?: Partial<RetryConfig>;
  enableSlowConnectionDetection?: boolean;
  slowConnectionThreshold?: number;
  onOnline?: () => void;
  onOffline?: () => void;
  enableNotifications?: boolean;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 30000,
  backoffMultiplier: 2,
};

export const useNetworkStatus = (options: NetworkHookOptions = {}) => {
  const {
    retryConfig = {},
    enableSlowConnectionDetection = true,
    slowConnectionThreshold = 1, // Mbps
    onOnline,
    onOffline,
    enableNotifications = true,
  } = options;

  const { info, warning, dismiss } = useNotification();
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isOnline: navigator.onLine,
    isSlowConnection: false,
    connectionType: 'unknown',
    downlink: 0,
    rtt: 0,
  });

  const offlineNotificationId = useRef<string | null>(null);
  const slowConnectionNotificationId = useRef<string | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const config = { ...DEFAULT_RETRY_CONFIG, ...retryConfig };

  // Check if browser supports Network Information API
  const hasNetworkInfo = 'connection' in navigator;

  const updateNetworkStatus = useCallback(() => {
    const isOnline = navigator.onLine;
    let connectionInfo = {
      connectionType: 'unknown',
      downlink: 0,
      rtt: 0,
      isSlowConnection: false,
    };

    if (hasNetworkInfo) {
      const connection = (navigator as any).connection;
      if (connection) {
        connectionInfo = {
          connectionType: connection.effectiveType || 'unknown',
          downlink: connection.downlink || 0,
          rtt: connection.rtt || 0,
          isSlowConnection: enableSlowConnectionDetection &&
            connection.downlink < slowConnectionThreshold,
        };
      }
    }

    setNetworkStatus({
      isOnline,
      ...connectionInfo,
    });

    return { isOnline, ...connectionInfo };
  }, [hasNetworkInfo, enableSlowConnectionDetection, slowConnectionThreshold]);

  // Handle online/offline events
  const handleOnline = useCallback(() => {
    updateNetworkStatus();

    if (enableNotifications && offlineNotificationId.current) {
      dismiss(offlineNotificationId.current);
      offlineNotificationId.current = null;
      info('인터넷 연결이 복구되었습니다.');
    }

    onOnline?.();
  }, [updateNetworkStatus, enableNotifications, dismiss, info, onOnline]);

  const handleOffline = useCallback(() => {
    updateNetworkStatus();

    if (enableNotifications) {
      offlineNotificationId.current = warning(
        '인터넷 연결이 끊어졌습니다. 연결을 확인해 주세요.',
        { duration: Infinity }
      );
    }

    onOffline?.();
  }, [updateNetworkStatus, enableNotifications, warning, onOffline]);

  // Handle connection type changes
  const handleConnectionChange = useCallback(() => {
    const status = updateNetworkStatus();

    if (enableNotifications) {
      // Handle slow connection notifications
      if (status.isSlowConnection && !slowConnectionNotificationId.current) {
        slowConnectionNotificationId.current = info(
          '느린 네트워크 연결이 감지되었습니다. 로딩이 지연될 수 있습니다.',
          { duration: 5000 }
        );
      } else if (!status.isSlowConnection && slowConnectionNotificationId.current) {
        dismiss(slowConnectionNotificationId.current);
        slowConnectionNotificationId.current = null;
      }
    }
  }, [updateNetworkStatus, enableNotifications, info, dismiss]);

  // Retry function with exponential backoff
  const retry = useCallback(async <T,>(
    operation: () => Promise<T>,
    customConfig?: Partial<RetryConfig>
  ): Promise<T> => {
    const finalConfig = { ...config, ...customConfig };
    let lastError: any;
    let delay = finalConfig.initialDelay;

    for (let attempt = 0; attempt <= finalConfig.maxRetries; attempt++) {
      try {
        const result = await operation();
        return result;
      } catch (error) {
        lastError = error;

        // Don't retry if we've reached max attempts
        if (attempt === finalConfig.maxRetries) {
          break;
        }

        // Don't retry if we're offline
        if (!networkStatus.isOnline) {
          throw new Error('네트워크 연결이 끊어져 재시도할 수 없습니다.');
        }

        // Wait before retrying
        await new Promise(resolve => {
          retryTimeoutRef.current = setTimeout(resolve, delay);
        });

        // Increase delay for next attempt (exponential backoff)
        delay = Math.min(delay * finalConfig.backoffMultiplier, finalConfig.maxDelay);
      }
    }

    throw lastError;
  }, [config, networkStatus.isOnline]);

  // Auto-retry function that waits for network to come back online
  const autoRetry = useCallback(async <T,>(
    operation: () => Promise<T>,
    options?: {
      retryConfig?: Partial<RetryConfig>;
      waitForOnline?: boolean;
      onRetryAttempt?: (attempt: number, maxAttempts: number) => void;
    }
  ): Promise<T> => {
    const {
      retryConfig: customConfig,
      waitForOnline = true,
    } = options || {};

    // If offline and waitForOnline is true, wait for connection
    if (!networkStatus.isOnline && waitForOnline) {
      return new Promise((resolve, reject) => {
        const handleReconnect = async () => {
          window.removeEventListener('online', handleReconnect);
          try {
            const result = await retry(operation, customConfig);
            resolve(result);
          } catch (error) {
            reject(error);
          }
        };

        window.addEventListener('online', handleReconnect);
      });
    }

    return retry(operation, customConfig);
  }, [networkStatus.isOnline, retry]);

  // Check network connectivity by pinging a reliable endpoint
  const checkConnectivity = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/health', {
        method: 'HEAD',
        cache: 'no-cache',
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      // Fallback: try pinging a reliable external service
      try {
        await fetch('https://www.google.com/favicon.ico', {
          method: 'HEAD',
          mode: 'no-cors',
          cache: 'no-cache',
          signal: AbortSignal.timeout(5000),
        });
        return true;
      } catch {
        return false;
      }
    }
  }, []);

  // Setup event listeners
  useEffect(() => {
    // Initial status check
    updateNetworkStatus();

    // Add event listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (hasNetworkInfo) {
      const connection = (navigator as any).connection;
      if (connection) {
        connection.addEventListener('change', handleConnectionChange);
      }
    }

    // Periodic connectivity check (every 30 seconds when online)
    const connectivityCheck = setInterval(async () => {
      if (networkStatus.isOnline) {
        const isActuallyOnline = await checkConnectivity();
        if (!isActuallyOnline) {
          // Browser thinks we're online but we can't reach the internet
          handleOffline();
        }
      }
    }, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);

      if (hasNetworkInfo) {
        const connection = (navigator as any).connection;
        if (connection) {
          connection.removeEventListener('change', handleConnectionChange);
        }
      }

      clearInterval(connectivityCheck);

      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [handleOnline, handleOffline, handleConnectionChange, hasNetworkInfo, checkConnectivity, networkStatus.isOnline]);

  return {
    networkStatus,
    retry,
    autoRetry,
    checkConnectivity,
    isOnline: networkStatus.isOnline,
    isSlowConnection: networkStatus.isSlowConnection,
    connectionType: networkStatus.connectionType,
  };
};

// Hook for API calls with automatic retry
export const useApiWithRetry = () => {
  const { autoRetry, isOnline } = useNetworkStatus();
  const { apiError } = useNotification();

  const apiCall = useCallback(async <T,>(
    operation: () => Promise<T>,
    options?: {
      showErrorNotification?: boolean;
      errorMessage?: string;
      retryOptions?: Parameters<typeof autoRetry>[1];
    }
  ): Promise<T> => {
    const {
      showErrorNotification = true,
      errorMessage = '요청 처리 중 오류가 발생했습니다.',
      retryOptions = {}
    } = options || {};

    try {
      return await autoRetry(operation, retryOptions);
    } catch (error) {
      if (showErrorNotification) {
        apiError(error, errorMessage);
      }
      throw error;
    }
  }, [autoRetry, apiError]);

  return {
    apiCall,
    isOnline,
  };
};

// React component for network status indicator
export const NetworkStatusIndicator = ({
  className = '',
  showWhenOnline = false,
  position = 'top-right'
}: {
  className?: string;
  showWhenOnline?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}) => {
  const { networkStatus } = useNetworkStatus({ enableNotifications: false });

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
  };

  if (networkStatus.isOnline && !showWhenOnline) {
    return null;
  }

  return (
    <div className={`fixed ${positionClasses[position]} z-50 ${className}`}>
      <div className={`
        px-3 py-2 rounded-lg shadow-lg text-sm font-medium flex items-center space-x-2
        ${networkStatus.isOnline
          ? 'bg-green-100 text-green-800 border border-green-200'
          : 'bg-red-100 text-red-800 border border-red-200'
        }
      `}>
        <div className={`w-2 h-2 rounded-full ${
          networkStatus.isOnline ? 'bg-green-500' : 'bg-red-500'
        }`} />
        <span>
          {networkStatus.isOnline ? '온라인' : '오프라인'}
        </span>
        {networkStatus.isSlowConnection && (
          <span className="text-yellow-600">(느림)</span>
        )}
      </div>
    </div>
  );
};