export interface TestStep {
  action: 'goto' | 'type' | 'click' | 'wait' | 'assert';
  selector?: string;
  value?: string;
  expectedOutcome?: string;
  order: number;
  timeout?: number;
}

export interface TestCase {
  _id?: string;
  name: string;
  description: string;
  url: string;
  timeout: number;
  retryCount: number;
  steps: TestStep[];
  assertions?: any[];
  performanceThresholds?: {
    maxStepTime: number;
    maxTotalTime: number;
  };
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface TestExecution {
  _id?: string;
  testCaseId: string;
  status: 'pending' | 'running' | 'passed' | 'failed' | 'aborted';
  startTime: Date;
  endTime?: Date;
  duration?: number;
  steps: {
    action: string;
    status: 'pending' | 'passed' | 'failed' | 'skipped';
    time?: number;
    error?: string;
    screenshot?: string;
  }[];
  metrics?: {
    cpuUsage: string;
    memoryUsage: string;
    networkRequests: number;
  };
  screenshots: string[];
  errorLogs: string[];
  executedBy: string;
}

export interface PerformanceMetric {
  _id?: string;
  testExecutionId: string;
  stepId: number;
  metricType: 'response_time' | 'load_time' | 'memory_usage';
  value: number;
  unit: string;
  timestamp: Date;
  threshold?: number;
  isThresholdExceeded: boolean;
}

export interface JavaRunnerRequest {
  id: string;
  url: string;
  steps: TestStep[];
}

export interface JavaRunnerResponse {
  testId: string;
  status: 'passed' | 'failed';
  duration: number;
  steps: {
    action: string;
    status: string;
    time: number;
  }[];
  metrics: {
    cpuUsage: string;
    memoryUsage: string;
  };
  screenshots: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
