// Performance monitoring utilities

interface PerformanceMetrics {
  componentName: string;
  renderTime: number;
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics[] = [];
  private renderStartTimes = new Map<string, number>();

  trackRender(componentName: string): () => void {
    const startTime = performance.now();
    this.renderStartTimes.set(componentName, startTime);

    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;

      this.metrics.push({
        componentName,
        renderTime,
        timestamp: Date.now()
      });

      if (import.meta.env.DEV) {
        console.log(`🚀 Component ${componentName} rendered in ${renderTime.toFixed(2)}ms`);
      }
    };
  }

  getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  clearMetrics(): void {
    this.metrics = [];
    this.renderStartTimes.clear();
  }
}

export const performanceMetrics = new PerformanceMonitor();

// Simple performance utilities
export const measureAsync = async <T>(
  operation: () => Promise<T>,
  label?: string
): Promise<T> => {
  const start = performance.now();
  try {
    const result = await operation();
    const duration = performance.now() - start;

    if (import.meta.env.DEV && label) {
      console.log(`⏱️ ${label} completed in ${duration.toFixed(2)}ms`);
    }

    return result;
  } catch (error) {
    const duration = performance.now() - start;

    if (import.meta.env.DEV && label) {
      console.log(`❌ ${label} failed after ${duration.toFixed(2)}ms`);
    }

    throw error;
  }
};

export const debounce = <T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): T => {
  let timeoutId: number;

  return ((...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => fn(...args), delay);
  }) as T;
};

export const throttle = <T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): T => {
  let inThrottle: boolean;

  return ((...args: any[]) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  }) as T;
};