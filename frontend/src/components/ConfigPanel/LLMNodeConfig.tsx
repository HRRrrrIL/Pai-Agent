import { Form, Input } from 'antd';
import { useMemo } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';

function LLMNodeConfig() {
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
      <Form.Item label="模型名称">
        <Input
          value={selected?.data.model}
          onChange={(event) => updateSelectedNodeData({ model: event.target.value })}
          placeholder="deepseek-chat"
        />
      </Form.Item>
      <Form.Item label="提示词模板">
        <Input.TextArea
          rows={8}
          value={selected?.data.prompt}
          onChange={(event) => updateSelectedNodeData({ prompt: event.target.value })}
          placeholder="请围绕 {{user_input}} 生成播客脚本"
        />
      </Form.Item>
    </Form>
  );
}

export default LLMNodeConfig;
