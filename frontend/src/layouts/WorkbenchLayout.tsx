import { ReactFlowProvider } from '@xyflow/react';
import { Card, Layout } from 'antd';
import { useState } from 'react';
import ConfigPanel from '../components/ConfigPanel';
import DebugDrawer from '../components/DebugDrawer';
import FlowCanvas from '../components/FlowCanvas';
import NodePanel from '../components/NodePanel';
import TopNavBar from '../components/TopNavBar';

const { Content } = Layout;

interface WorkbenchLayoutProps {
  onSave: () => void;
}

function WorkbenchLayout({ onSave }: WorkbenchLayoutProps) {
  const [debugOpen, setDebugOpen] = useState(false);

  return (
    <Layout style={{ height: '100vh', background: '#f5f5f5' }}>
      <TopNavBar onSave={onSave} onDebug={() => setDebugOpen(true)} />
      <Content style={{ padding: 12 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '240px 1fr 320px',
            gap: 12,
            height: 'calc(100vh - 80px)',
          }}
        >
          <Card size="small" title="节点库">
            <NodePanel />
          </Card>
          <Card size="small" styles={{ body: { height: '100%', padding: 0 } }}>
            <ReactFlowProvider>
              <FlowCanvas />
            </ReactFlowProvider>
          </Card>
          <ConfigPanel />
        </div>
      </Content>
      <DebugDrawer open={debugOpen} onClose={() => setDebugOpen(false)} />
    </Layout>
  );
}

export default WorkbenchLayout;
