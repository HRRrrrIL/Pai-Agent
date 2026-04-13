import type { Edge, Node } from '@xyflow/react';

export type RunStatus = 'IDLE' | 'RUNNING' | 'SUCCESS' | 'FAILED';

export interface AppNodeData {
  [key: string]: unknown;
  label: string;
  nodeType: 'input' | 'deepseek' | 'qwen' | 'zhipu' | 'ai_ping' | 'llm' | 'tts' | 'output';
  description?: string;
  model?: string;
  prompt?: string;
  voice?: string;
  responseContent?: string;
  runStatus?: RunStatus;
  lastMessage?: string;
}

export type WorkflowNode = Node<AppNodeData>;
export type WorkflowEdge = Edge;

export interface WorkflowPayload {
  name: string;
  description: string;
  flowData: string;
}
