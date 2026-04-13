import { Form, Input } from 'antd';
import { useMemo } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';

function OutputNodeConfig() {
  const nodes = useWorkflowStore((state) => state.nodes);
  const selectedNodeId = useWorkflowStore((state) => state.selectedNodeId);
  const updateSelectedNodeData = useWorkflowStore((state) => state.updateSelectedNodeData);
  const selected = useMemo(() => nodes.find((item) => item.id === selectedNodeId), [nodes, selectedNodeId]);

  return (
    <Form layout="vertical">
      <Form.Item label="节点名称">
        <Input
          value={selected?.data.label}
          onChange={(event) => updateSelectedNodeData({ label: event.target.value })}
        />
      </Form.Item>
      <Form.Item label="输出模板">
        <Input.TextArea
          rows={6}
          value={selected?.data.responseContent || '{{audioUrl}}'}
          onChange={(event) => updateSelectedNodeData({ responseContent: event.target.value })}
          placeholder="{{audioUrl}}"
        />
      </Form.Item>
    </Form>
  );
}

export default OutputNodeConfig;
