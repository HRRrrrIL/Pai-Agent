import http, { unwrap } from './request';
import type { ApiResult, ExecutionResponse, WorkflowResponse } from '../types/api';
import type { WorkflowPayload } from '../types/workflow';

export async function createWorkflow(payload: WorkflowPayload): Promise<WorkflowResponse> {
  const { data } = await http.post<ApiResult<WorkflowResponse>>('/workflows', payload);
  return unwrap(data);
}

export async function updateWorkflow(id: number, payload: WorkflowPayload): Promise<WorkflowResponse> {
  const { data } = await http.put<ApiResult<WorkflowResponse>>(`/workflows/${id}`, payload);
  return unwrap(data);
}

export async function getWorkflow(id: number): Promise<WorkflowResponse> {
  const { data } = await http.get<ApiResult<WorkflowResponse>>(`/workflows/${id}`);
  return unwrap(data);
}

export async function listWorkflows(): Promise<WorkflowResponse[]> {
  const { data } = await http.get<ApiResult<WorkflowResponse[]>>('/workflows');
  return unwrap(data);
}

export async function executeWorkflow(id: number, inputData: string): Promise<ExecutionResponse> {
  const { data } = await http.post<ApiResult<ExecutionResponse>>(`/workflows/${id}/execute`, { inputData });
  return unwrap(data);
}

export function buildExecutionStreamUrl(id: number, inputData: string, token: string): string {
  const params = new URLSearchParams({
    inputData,
    token,
  });
  return `/api/workflows/${id}/execute/stream?${params.toString()}`;
}
