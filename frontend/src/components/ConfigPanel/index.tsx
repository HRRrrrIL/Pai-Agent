import { Card, Empty } from 'antd';
import { useMemo } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import InputNodeConfig from './InputNodeConfig';
import LLMNodeConfig from './LLMNodeConfig';
import OutputNodeConfig from './OutputNodeConfig';
import ToolNodeConfig from './ToolNodeConfig';

function ConfigPanel() {
  const nodes = useWorkflowStore((state) => state.nodes);
  const selectedNodeId = useWorkflowStore((state) => state.selectedNodeId);
  const selectedNode = useMemo(() => nodes.find((item) => item.id === selectedNodeId), [nodes, selectedNodeId]);

  if (!selectedNode) {
    return (
      <Card size="small" title="节点配置">
        <Empty description="请选择一个节点后进行配置" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </Card>
    );
  }

  const type = selectedNode.data.nodeType;
  if (type === 'input') return <InputNodeConfig />;
  if (type === 'output') return <OutputNodeConfig />;
  if (type === 'tts') return <ToolNodeConfig />;
  return <LLMNodeConfig />;
}

export default ConfigPanel;
