import React, { memo, useMemo, useCallback, useState, useEffect } from 'react';
import { Loader2, WifiOff, RefreshCw } from 'lucide-react';
import { LoadingSpinner } from '../contexts/LoadingContext';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

// Optimized image component with lazy loading and error handling
export const OptimizedImage = memo(({
  src,
  alt,
  className = '',
  fallbackSrc,
  placeholder,
  onLoad,
  onError,
  ...props
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  placeholder?: string;
  onLoad?: () => void;
  onError?: (error: any) => void;
  [key: string]: any;
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    onLoad?.();
  }, [onLoad]);

  const handleError = useCallback((error: any) => {
    setIsLoading(false);
    setHasError(true);
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      setHasError(false);
    } else {
      onError?.(error);
    }
  }, [fallbackSrc, currentSrc, onError]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
          {placeholder ? (
            <span className="text-gray-400 text-sm">{placeholder}</span>
          ) : (
            <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
          )}
        </div>
      )}

      {hasError && !fallbackSrc ? (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
          <span className="text-gray-400 text-sm">이미지 로드 실패</span>
        </div>
      ) : (
        <img
          src={currentSrc}
          alt={alt}
          className={`transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
          onLoad={handleLoad}
          onError={handleError}
          loading="lazy"
          {...props}
        />
      )}
    </div>
  );
});

OptimizedImage.displayName = 'OptimizedImage';

// Virtual scrolling list for large datasets
export const VirtualList = memo(({
  items,
  itemHeight,
  containerHeight,
  renderItem,
  className = '',
  overscan = 5,
}: {
  items: any[];
  itemHeight: number;
  containerHeight: number;
  renderItem: (item: any, index: number) => React.ReactNode;
  className?: string;
  overscan?: number;
}) => {
  const [scrollTop, setScrollTop] = useState(0);

  const visibleItems = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const endIndex = Math.min(
      items.length - 1,
      Math.floor((scrollTop + containerHeight) / itemHeight) + overscan
    );

    return items.slice(startIndex, endIndex + 1).map((item, index) => ({
      item,
      index: startIndex + index,
    }));
  }, [items, itemHeight, scrollTop, containerHeight, overscan]);

  const totalHeight = items.length * itemHeight;

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  return (
    <div
      className={`overflow-auto ${className}`}
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {visibleItems.map(({ item, index }) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              top: index * itemHeight,
              left: 0,
              right: 0,
              height: itemHeight,
            }}
          >
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    </div>
  );
});

VirtualList.displayName = 'VirtualList';

// Optimized data table with virtual scrolling and sorting
export const OptimizedTable = memo(({
  data,
  columns,
  rowHeight = 60,
  maxHeight = 400,
  sortable = true,
  selectable = false,
  onRowSelect,
  className = '',
}: {
  data: any[];
  columns: Array<{
    key: string;
    label: string;
    sortable?: boolean;
    render?: (value: any, row: any, index: number) => React.ReactNode;
    width?: string;
  }>;
  rowHeight?: number;
  maxHeight?: number;
  sortable?: boolean;
  selectable?: boolean;
  onRowSelect?: (selectedRows: any[]) => void;
  className?: string;
}) => {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());

  const sortedData = useMemo(() => {
    if (!sortConfig) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortConfig]);

  const handleSort = useCallback((key: string) => {
    if (!sortable) return;

    setSortConfig(current => {
      if (current?.key === key) {
        return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  }, [sortable]);

  const handleRowSelect = useCallback((index: number, checked: boolean) => {
    setSelectedRows(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(index);
      } else {
        newSet.delete(index);
      }

      const selectedData = Array.from(newSet).map(i => sortedData[i]);
      onRowSelect?.(selectedData);

      return newSet;
    });
  }, [sortedData, onRowSelect]);

  const renderRow = useCallback((row: any, index: number) => (
    <div className="flex items-center border-b border-gray-100 hover:bg-gray-50 transition-colors">
      {selectable && (
        <div className="w-12 flex items-center justify-center">
          <input
            type="checkbox"
            checked={selectedRows.has(index)}
            onChange={(e) => handleRowSelect(index, e.target.checked)}
            className="rounded text-blue-600 focus:ring-blue-500"
          />
        </div>
      )}
      {columns.map((column) => (
        <div
          key={column.key}
          className="px-4 py-3 text-sm text-gray-900 flex-1"
          style={{ width: column.width }}
        >
          {column.render ? column.render(row[column.key], row, index) : row[column.key]}
        </div>
      ))}
    </div>
  ), [columns, selectable, selectedRows, handleRowSelect]);

  return (
    <div className={`bg-white border border-gray-200 rounded-lg overflow-hidden ${className}`}>
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="flex items-center">
          {selectable && <div className="w-12" />}
          {columns.map((column) => (
            <div
              key={column.key}
              className={`px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex-1 ${
                sortable && column.sortable !== false ? 'cursor-pointer hover:bg-gray-100' : ''
              }`}
              style={{ width: column.width }}
              onClick={() => sortable && column.sortable !== false && handleSort(column.key)}
            >
              <div className="flex items-center space-x-1">
                <span>{column.label}</span>
                {sortable && column.sortable !== false && sortConfig?.key === column.key && (
                  <span className="text-blue-500">
                    {sortConfig.direction === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Body with Virtual Scrolling */}
      <VirtualList
        items={sortedData}
        itemHeight={rowHeight}
        containerHeight={Math.min(maxHeight, sortedData.length * rowHeight)}
        renderItem={renderRow}
      />
    </div>
  );
});

OptimizedTable.displayName = 'OptimizedTable';

// Infinite scroll component
export const InfiniteScroll = memo(({
  hasMore,
  loadMore,
  loading,
  children,
  threshold = 100,
  className = '',
}: {
  hasMore: boolean;
  loadMore: () => void;
  loading: boolean;
  children: React.ReactNode;
  threshold?: number;
  className?: string;
}) => {
  const [element, setElement] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!element || loading || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: `${threshold}px` }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [element, loading, hasMore, loadMore, threshold]);

  return (
    <div className={className}>
      {children}
      <div ref={setElement} className="w-full h-4" />
      {loading && (
        <div className="flex justify-center py-4">
          <div className="text-center">
            <LoadingSpinner />
            <p className="mt-2 text-gray-600 text-sm">더 많은 데이터를 불러오는 중...</p>
          </div>
        </div>
      )}
    </div>
  );
});

InfiniteScroll.displayName = 'InfiniteScroll';

// Network-aware component that adapts to connection quality
export const NetworkAwareContent = memo(({
  children,
  lowQualityFallback,
  offlineFallback,
  className = '',
}: {
  children: React.ReactNode;
  lowQualityFallback?: React.ReactNode;
  offlineFallback?: React.ReactNode;
  className?: string;
}) => {
  const { networkStatus } = useNetworkStatus();

  if (!networkStatus.isOnline && offlineFallback) {
    return <div className={className}>{offlineFallback}</div>;
  }

  if (networkStatus.isSlowConnection && lowQualityFallback) {
    return <div className={className}>{lowQualityFallback}</div>;
  }

  return <div className={className}>{children}</div>;
});

NetworkAwareContent.displayName = 'NetworkAwareContent';

// Smart refresh component with pull-to-refresh on mobile
export const SmartRefresh = memo(({
  onRefresh,
  children,
  className = '',
  threshold = 80,
}: {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  className?: string;
  threshold?: number;
}) => {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [startY, setStartY] = useState(0);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setStartY(e.touches[0].clientY);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (window.scrollY > 0) return; // Only allow pull-to-refresh at top

    const currentY = e.touches[0].clientY;
    const distance = Math.max(0, currentY - startY);
    setPullDistance(Math.min(distance, threshold * 1.5));
  }, [startY, threshold]);

  const handleTouchEnd = useCallback(async () => {
    if (pullDistance >= threshold && !isRefreshing) {
      setIsRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
      }
    }
    setPullDistance(0);
  }, [pullDistance, threshold, isRefreshing, onRefresh]);

  return (
    <div
      className={`relative ${className}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull-to-refresh indicator */}
      {pullDistance > 0 && (
        <div
          className="absolute top-0 left-0 right-0 flex justify-center items-center bg-blue-50 border-b border-blue-200 transition-all duration-200"
          style={{ height: Math.min(pullDistance, threshold) }}
        >
          {pullDistance >= threshold ? (
            <div className="flex items-center space-x-2 text-blue-600">
              <RefreshCw className="w-4 h-4" />
              <span className="text-sm">놓으면 새로고침</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-blue-400">
              <RefreshCw className="w-4 h-4" />
              <span className="text-sm">아래로 당겨서 새로고침</span>
            </div>
          )}
        </div>
      )}

      {/* Loading indicator */}
      {isRefreshing && (
        <div className="flex justify-center items-center py-4 bg-blue-50 border-b border-blue-200">
          <div className="flex items-center space-x-2 text-blue-600">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">새로고침 중...</span>
          </div>
        </div>
      )}

      <div style={{ transform: `translateY(${pullDistance}px)` }}>
        {children}
      </div>
    </div>
  );
});

SmartRefresh.displayName = 'SmartRefresh';

// Offline fallback component
export const OfflineFallback = memo(({
  title = '오프라인 상태입니다',
  message = '인터넷 연결을 확인하고 다시 시도해 주세요.',
  onRetry,
  className = '',
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center ${className}`}>
      <WifiOff className="w-16 h-16 text-gray-400 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-6 max-w-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>다시 시도</span>
        </button>
      )}
    </div>
  );
});

OfflineFallback.displayName = 'OfflineFallback';