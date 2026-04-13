import { Collapse, List, Typography } from 'antd';
import { NODE_CATEGORIES, NODE_TEMPLATES } from '../constants/nodeDefinitions';
import type { AppNodeData } from '../types/workflow';

const { Text } = Typography;

function NodeItem({ nodeType }: { nodeType: AppNodeData['nodeType'] }) {
  const template = NODE_TEMPLATES.find((item) => item.key === nodeType);
  if (!template) return null;

  const Icon = template.icon;
  return (
    <List.Item
      draggable
      style={{ cursor: 'grab', paddingInline: 4 }}
      onDragStart={(event) => {
        event.dataTransfer.setData('application/paiagent-node', template.key);
        event.dataTransfer.effectAllowed = 'move';
      }}
    >
      <List.Item.Meta
        avatar={<Icon style={{ color: template.color }} />}
        title={template.label}
        description={<Text type="secondary">{template.description}</Text>}
      />
    </List.Item>
  );
}

function NodePanel() {
  return (
    <Collapse
      size="small"
      defaultActiveKey={['llm', 'tool', 'io']}
      items={[
        {
          key: 'llm',
          label: '大模型节点',
          children: <List dataSource={NODE_CATEGORIES.llm} renderItem={(item) => <NodeItem nodeType={item} />} />,
        },
        {
          key: 'tool',
          label: '工具节点',
          children: <List dataSource={NODE_CATEGORIES.tool} renderItem={(item) => <NodeItem nodeType={item} />} />,
        },
        {
          key: 'io',
          label: '输入输出节点',
          children: <List dataSource={NODE_CATEGORIES.io} renderItem={(item) => <NodeItem nodeType={item} />} />,
        },
      ]}
    />
  );
}

export default NodePanel;
