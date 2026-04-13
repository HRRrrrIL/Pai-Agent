import type { NodeProps } from '@xyflow/react';
import BaseNode from './BaseNode';
import type { WorkflowNode } from '../types/workflow';

function ToolNode({ data }: NodeProps<WorkflowNode>) {
  const nodeData = data;
  return <BaseNode data={nodeData} background="#fff7e6" extra={nodeData.voice || 'Cherry'} />;
}

export default ToolNode;
