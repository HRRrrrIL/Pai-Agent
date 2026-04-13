import { Button, Card, List, Space, Typography, message } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listWorkflows } from '../api/workflow';
import type { WorkflowResponse } from '../types/api';

const { Title, Text } = Typography;

function MainPage() {
  const [list, setList] = useState<WorkflowResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiMessage, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  const fetchList = async () => {
    setLoading(true);
    try {
      setList(await listWorkflows());
    } catch (error) {
      apiMessage.error(error instanceof Error ? error.message : '获取工作流失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchList();
  }, []);

  return (
    <div style={{ padding: 24 }}>
      {contextHolder}
      <Card>
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Title level={4} style={{ margin: 0 }}>
            工作流列表
          </Title>
          <Button type="primary" onClick={() => navigate('/editor/new')}>
            新建工作流
          </Button>
        </Space>
        <List
          loading={loading}
          dataSource={list}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Button key="open" type="link" onClick={() => navigate(`/editor/${item.id}`)}>
                  打开
                </Button>,
              ]}
            >
              <List.Item.Meta title={item.name} description={item.description || '无描述'} />
              <Text type="secondary">ID: {item.id}</Text>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
}

export default MainPage;
