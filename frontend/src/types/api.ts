export interface ApiResult<T> {
  code: number;
  message: string;
  data: T;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: {
    username: string;
  };
}

export interface WorkflowResponse {
  id: number;
  name: string;
  description?: string;
  flowData: string;
  createdAt: string;
  updatedAt: string;
}

export interface NodeExecutionResult {
  nodeId: string;
  nodeName: string;
  status: string;
  input?: string;
  output?: string;
  duration?: number;
  error?: string;
}

export interface ExecutionResponse {
  executionId: number;
  status: string;
  nodeResults: NodeExecutionResult[];
  outputData?: string;
  duration: number;
}

export interface ExecutionEvent {
  eventType: 'WORKFLOW_START' | 'NODE_START' | 'NODE_SUCCESS' | 'NODE_ERROR' | 'NODE_PROGRESS' | 'WORKFLOW_COMPLETE';
  nodeId?: string;
  nodeName?: string;
  status?: string;
  message?: string;
  data?: unknown;
  timestamp: number;
}
