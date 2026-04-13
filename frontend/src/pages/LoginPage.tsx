import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const { Title } = Typography;

function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [apiMessage, contextHolder] = message.useMessage();

  return (
    <div style={{ height: '100vh', display: 'grid', placeItems: 'center', background: '#f5f5f5' }}>
      {contextHolder}
      <Card style={{ width: 360 }}>
        <Title level={4}>PaiAgent-One 登录</Title>
        <Form
          layout="vertical"
          initialValues={{ username: 'admin', password: 'admin123' }}
          onFinish={async (values) => {
            try {
              await login(values.username, values.password);
              apiMessage.success('登录成功');
              navigate('/');
            } catch (error) {
              apiMessage.error(error instanceof Error ? error.message : '登录失败');
            }
          }}
        >
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input prefix={<UserOutlined />} />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            登录
          </Button>
        </Form>
      </Card>
    </div>
  );
}

export default LoginPage;
