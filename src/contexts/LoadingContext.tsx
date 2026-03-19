import React, { createContext, useContext, useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingState {
  isLoading: boolean;
  message?: string;
}

interface LoadingContextType {
  globalLoading: LoadingState;
  setGlobalLoading: (loading: boolean, message?: string) => void;
  componentLoading: Record<string, LoadingState>;
  setComponentLoading: (componentId: string, loading: boolean, message?: string) => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export const LoadingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [globalLoading, setGlobalLoadingState] = useState<LoadingState>({ isLoading: false });
  const [componentLoading, setComponentLoadingState] = useState<Record<string, LoadingState>>({});

  const setGlobalLoading = (loading: boolean, message?: string) => {
    setGlobalLoadingState({ isLoading: loading, message });
  };

  const setComponentLoading = (componentId: string, loading: boolean, message?: string) => {
    setComponentLoadingState(prev => ({
      ...prev,
      [componentId]: { isLoading: loading, message }
    }));
  };

  return (
    <LoadingContext.Provider value={{
      globalLoading,
      setGlobalLoading,
      componentLoading,
      setComponentLoading
    }}>
      {children}
    </LoadingContext.Provider>
  );
};

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within LoadingProvider');
  }
  return context;
};

export const useComponentLoading = (componentId: string) => {
  const { componentLoading, setComponentLoading } = useLoading();

  const loading = componentLoading[componentId] || { isLoading: false };

  const setLoading = (isLoading: boolean, message?: string) => {
    setComponentLoading(componentId, isLoading, message);
  };

  return { loading, setLoading };
};

// Loading Spinner Component
export const LoadingSpinner: React.FC<{ size?: 'sm' | 'md' | 'lg'; className?: string }> = ({
  size = 'md',
  className = ''
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <Loader2 className={`animate-spin ${sizeClasses[size]} ${className}`} />
  );
};

// Skeleton Card Component
export const SkeletonCard: React.FC<{ className?: string; height?: string }> = ({
  className = '',
  height = 'h-4'
}) => {
  return (
    <div className={`animate-pulse bg-gray-200 rounded ${height} ${className}`} />
  );
};