import React, { Suspense, lazy } from 'react';
import { LoadingSpinner } from '../contexts/LoadingContext';
import ErrorBoundary from './ErrorBoundary';

// Lazy load main pages
export const Dashboard = lazy(() => import('../pages/Dashboard'));
export const Phishing = lazy(() => import('../pages/Phishing'));
export const Templates = lazy(() => import('../pages/Templates'));
export const TemplateCreate = lazy(() => import('../pages/TemplateCreate'));
export const LoginPage = lazy(() => import('../auth/LoginPage'));

// Lazy load heavy components
export const DashboardOverview = lazy(() => import('../dashboard/DashboardOverview'));
export const EmployeeUpload = lazy(() => import('../components/EmployeeUpload'));
export const TemplateLibrary = lazy(() => import('../templates/TemplateLibrary'));
export const AITemplateGenerator = lazy(() => import('../templates/AITemplateGenerator'));

// Lazy load chart components (commented out until file exists)
// export const ChartComponents = lazy(() => import('../dashboard/ChartComponents'));

// Loading fallback component
const PageLoadingFallback = ({ message = '페이지를 불러오는 중...' }: { message?: string }) => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <LoadingSpinner size="lg" />
      <p className="mt-2 text-gray-600">{message}</p>
    </div>
  </div>
);

const ComponentLoadingFallback = ({ message = '컴포넌트를 불러오는 중...' }: { message?: string }) => (
  <div className="flex items-center justify-center p-8">
    <div className="text-center">
      <LoadingSpinner />
      <p className="mt-2 text-gray-600 text-sm">{message}</p>
    </div>
  </div>
);

// HOC for lazy loading with error boundary and loading states
export const withLazyLoading = <P extends object>(
  LazyComponent: React.LazyExoticComponent<React.ComponentType<P>>,
  loadingFallback?: React.ReactNode,
  errorFallback?: React.ReactNode
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary fallback={errorFallback}>
      <Suspense fallback={loadingFallback || <ComponentLoadingFallback />}>
        <LazyComponent {...props} />
      </Suspense>
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withLazyLoading(Component)`;
  return WrappedComponent;
};

// Pre-configured lazy components with appropriate loading states
export const LazyDashboard = withLazyLoading(
  Dashboard,
  <PageLoadingFallback message="대시보드를 불러오는 중..." />
);

export const LazyPhishing = withLazyLoading(
  Phishing,
  <PageLoadingFallback message="피싱 훈련 페이지를 불러오는 중..." />
);

export const LazyTemplates = withLazyLoading(
  Templates,
  <PageLoadingFallback message="템플릿 라이브러리를 불러오는 중..." />
);

export const LazyTemplateCreate = withLazyLoading(
  TemplateCreate,
  <PageLoadingFallback message="템플릿 생성 페이지를 불러오는 중..." />
);

export const LazyLoginPage = withLazyLoading(
  LoginPage,
  <PageLoadingFallback message="로그인 페이지를 불러오는 중..." />
);

export const LazyDashboardOverview = withLazyLoading(
  DashboardOverview,
  <ComponentLoadingFallback message="대시보드 데이터를 불러오는 중..." />
);

export const LazyEmployeeUpload = withLazyLoading(
  EmployeeUpload,
  <ComponentLoadingFallback message="파일 업로드 컴포넌트를 불러오는 중..." />
);

export const LazyTemplateLibrary = withLazyLoading(
  TemplateLibrary,
  <ComponentLoadingFallback message="템플릿 라이브러리를 불러오는 중..." />
);

export const LazyAITemplateGenerator = withLazyLoading(
  AITemplateGenerator,
  <ComponentLoadingFallback message="AI 템플릿 생성기를 불러오는 중..." />
);

// export const LazyChartComponents = withLazyLoading(
//   ChartComponents,
//   <ComponentLoadingFallback message="차트를 불러오는 중..." />
// );

// Preload functions for critical routes - Note: preload is not available on lazy components
// These functions exist for potential future implementation
export const preloadDashboard = () => {
  // Dashboard preload functionality would be implemented here if needed
  console.log('Dashboard preload requested');
};

export const preloadPhishing = () => {
  // Phishing page preload functionality would be implemented here if needed
  console.log('Phishing page preload requested');
};

export const preloadTemplates = () => {
  // Templates page preload functionality would be implemented here if needed
  console.log('Templates page preload requested');
};

// Hook to preload components based on user interactions
export const usePreloadComponents = () => {
  const preload = {
    dashboard: preloadDashboard,
    phishing: preloadPhishing,
    templates: preloadTemplates,
  };

  return preload;
};