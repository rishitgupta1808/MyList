export interface RequestMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  totalDuration: number;
}

class MetricsService {
  private metrics: Map<string, RequestMetrics> = new Map();

  recordRequest(endpoint: string, duration: number, success: boolean): void {
    const current = this.metrics.get(endpoint) || {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      totalDuration: 0,
    };

    current.totalRequests++;
    if (success) {
      current.successfulRequests++;
    } else {
      current.failedRequests++;
    }
    current.totalDuration += duration;

    this.metrics.set(endpoint, current);
  }

  getMetrics(endpoint?: string): RequestMetrics | Map<string, RequestMetrics> {
    if (endpoint) {
      return this.metrics.get(endpoint) || {
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        totalDuration: 0,
      };
    }
    return new Map(this.metrics);
  }

  getAverageDuration(endpoint: string): number {
    const metrics = this.metrics.get(endpoint);
    if (!metrics || metrics.totalRequests === 0) return 0;
    return metrics.totalDuration / metrics.totalRequests;
  }

  reset(): void {
    this.metrics.clear();
  }
}

export const metricsService = new MetricsService();


