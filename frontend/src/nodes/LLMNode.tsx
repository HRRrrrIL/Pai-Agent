import type { NodeProps } from '@xyflow/react';
import BaseNode from './BaseNode';
import type { WorkflowNode } from '../types/workflow';

function LLMNode({ data }: NodeProps<WorkflowNode>) {
  const nodeData = data;
  return <BaseNode data={nodeData} background="#e6f4ff" extra={nodeData.model || 'mock-model'} />;
}

export default LLMNode;
