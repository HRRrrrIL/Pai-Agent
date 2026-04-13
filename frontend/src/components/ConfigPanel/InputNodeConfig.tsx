import { Card, Typography } from 'antd';

const { Paragraph } = Typography;

function InputNodeConfig() {
  return (
    <Card size="small" title="输入节点配置">
      <Paragraph>该节点为工作流入口，调试时会将输入文本写入变量：`user_input`。</Paragraph>
    </Card>
  );
}

export default InputNodeConfig;
