import { Form, Input, Select } from 'antd';
import { useMemo } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';

function ToolNodeConfig() {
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
      <Form.Item label="音色">
        <Select
          value={selected?.data.voice || 'Cherry'}
          options={[
            { value: 'Cherry', label: 'Cherry' },
            { value: 'Luna', label: 'Luna' },
            { value: 'Neo', label: 'Neo' },
          ]}
          onChange={(value) => updateSelectedNodeData({ voice: value })}
        />
      </Form.Item>
    </Form>
  );
}

export default ToolNodeConfig;
