import { Handle, Position } from '@xyflow/react';
import { Badge, Card, Space, Tag, Typography } from 'antd';
import type { AppNodeData } from '../types/workflow';

const { Text } = Typography;

function statusColor(status: AppNodeData['runStatus']) {
  if (status === 'RUNNING') return 'processing';
  if (status === 'SUCCESS') return 'success';
  if (status === 'FAILED') return 'error';
  return 'default';
}

interface BaseNodeProps {
  data: AppNodeData;
  canInput?: boolean;
  canOutput?: boolean;
  extra?: string;
  background: string;
}

function BaseNode({ data, canInput = true, canOutput = true, extra, background }: BaseNodeProps) {
  return (
    <Card
      size="small"
      style={{
        width: 220,
        borderRadius: 12,
        background,
        border: '1px solid #d9d9d9',
      }}
      styles={{ body: { padding: 10 } }}
    >
      {canInput && <Handle type="target" position={Position.Left} />}
      {canOutput && <Handle type="source" position={Position.Right} />}
      <Space direction="vertical" size={2} style={{ width: '100%' }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Text strong>{data.label}</Text>
          <Badge status={statusColor(data.runStatus)} />
        </Space>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {data.description || data.nodeType}
        </Text>
        {extra ? <Tag>{extra}</Tag> : null}
      </Space>
    </Card>
  );
}

export default BaseNode;
