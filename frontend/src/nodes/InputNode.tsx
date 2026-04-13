import type { NodeProps } from '@xyflow/react';
import BaseNode from './BaseNode';
import type { WorkflowNode } from '../types/workflow';

function InputNode({ data }: NodeProps<WorkflowNode>) {
  return <BaseNode data={data} canInput={false} canOutput background="#f6ffed" extra="输入" />;
}

export default InputNode;
