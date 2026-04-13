import http, { unwrap } from './request';
import type { ApiResult } from '../types/api';

export interface LLMConfigItem {
  id: number;
  provider: string;
  configName: string;
  apiUrl: string;
  model: string;
  temperature: number;
  isDefault: number;
}

export async function listLLMConfigs(): Promise<LLMConfigItem[]> {
  const { data } = await http.get<ApiResult<LLMConfigItem[]>>('/llm-configs');
  return unwrap(data);
}
