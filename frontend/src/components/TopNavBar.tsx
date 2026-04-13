import { BugOutlined, LogoutOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { Button, Input, Space, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useWorkflowStore } from '../store/workflowStore';

const { Text } = Typography;

interface TopNavBarProps {
  onSave: () => void;
  onDebug: () => void;
}

function TopNavBar({ onSave, onDebug }: TopNavBarProps) {
  const navigate = useNavigate();
  const username = useAuthStore((state) => state.username);
  const logout = useAuthStore((state) => state.logout);
  const workflowName = useWorkflowStore((state) => state.workflowName);
  const workflowDescription = useWorkflowStore((state) => state.workflowDescription);
  const setWorkflowMeta = useWorkflowStore((state) => state.setWorkflowMeta);
  const resetDefaultFlow = useWorkflowStore((state) => state.resetDefaultFlow);

  return (
    <div
      style={{
        height: 56,
        borderBottom: '1px solid #f0f0f0',
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
      }}
    >
      <Space>
        <Text strong>PaiAgent-One</Text>
        <Input
          size="small"
          value={workflowName}
          style={{ width: 240 }}
          onChange={(event) => setWorkflowMeta(event.target.value, workflowDescription)}
        />
      </Space>
      <Space>
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            resetDefaultFlow();
            navigate('/editor/new');
          }}
        >
          新建
        </Button>
        <Button icon={<SaveOutlined />} onClick={onSave}>
          保存
        </Button>
        <Button type="primary" icon={<BugOutlined />} onClick={onDebug}>
          调试
        </Button>
        <Text type="secondary">{username}</Text>
        <Button
          icon={<LogoutOutlined />}
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
        >
          退出
        </Button>
      </Space>
    </div>
  );
}

export default TopNavBar;
