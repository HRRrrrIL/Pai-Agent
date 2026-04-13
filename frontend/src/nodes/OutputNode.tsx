import type { NodeProps } from '@xyflow/react';
import BaseNode from './BaseNode';
import type { WorkflowNode } from '../types/workflow';

function OutputNode({ data }: NodeProps<WorkflowNode>) {
  return <BaseNode data={data} canInput canOutput={false} background="#f9f0ff" extra="输出" />;
}

export default OutputNode;
