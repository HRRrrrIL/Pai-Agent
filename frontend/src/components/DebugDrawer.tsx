import { useRef, useState } from 'react';
import { Button, Drawer, Input, Space, Steps, Tag, Typography, message } from 'antd';
import { buildExecutionStreamUrl, createWorkflow, updateWorkflow } from '../api/workflow';
import { useAuthStore } from '../store/authStore';
import { useWorkflowStore } from '../store/workflowStore';
import type { ExecutionEvent } from '../types/api';
import { serializeFlow } from '../utils/workflow';
import AudioPlayer from './AudioPlayer';

const { Text } = Typography;

interface DebugDrawerProps {
  open: boolean;
  onClose: () => void;
}

type StepLog = {
  title: string;
  description: string;
  status: 'wait' | 'process' | 'finish' | 'error';
};

function parseEvent(raw: MessageEvent): ExecutionEvent | null {
  try {
    return JSON.parse(raw.data) as ExecutionEvent;
  } catch {
    return null;
  }
}

function DebugDrawer({ open, onClose }: DebugDrawerProps) {
  const [inputText, setInputText] = useState('今天聊聊 AI Agent 的播客创作流程。');
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<StepLog[]>([]);
  const [audioUrl, setAudioUrl] = useState('');
  const [workflowStatus, setWorkflowStatus] = useState<'IDLE' | 'RUNNING' | 'SUCCESS' | 'FAILED'>('IDLE');
  const eventSourceRef = useRef<EventSource | null>(null);
  const [apiMessage, contextHolder] = message.useMessage();

  const token = useAuthStore((state) => state.token);
  const workflowId = useWorkflowStore((state) => state.workflowId);
  const workflowName = useWorkflowStore((state) => state.workflowName);
  const workflowDescription = useWorkflowStore((state) => state.workflowDescription);
  const nodes = useWorkflowStore((state) => state.nodes);
  const edges = useWorkflowStore((state) => state.edges);
  const setWorkflowId = useWorkflowStore((state) => state.setWorkflowId);
  const setNodeRunStatus = useWorkflowStore((state) => state.setNodeRunStatus);
  const clearNodeRunStatus = useWorkflowStore((state) => state.clearNodeRunStatus);

  const closeStream = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  };

  const saveBeforeRun = async (): Promise<number> => {
    const payload = {
      name: workflowName,
      description: workflowDescription,
      flowData: serializeFlow(nodes, edges),
    };

    if (workflowId) {
      await updateWorkflow(workflowId, payload);
      return workflowId;
    }
    const created = await createWorkflow(payload);
    setWorkflowId(created.id);
    return created.id;
  };

  const appendLog = (log: StepLog) => setLogs((prev) => [...prev, log]);

  const runWithSSE = async () => {
    if (!token) {
      apiMessage.error('请先登录');
      return;
    }
    if (!inputText.trim()) {
      apiMessage.warning('请输入调试文本');
      return;
    }

    setRunning(true);
    setAudioUrl('');
    setLogs([]);
    setWorkflowStatus('RUNNING');
    clearNodeRunStatus();
    closeStream();

    try {
      const id = await saveBeforeRun();
      const url = buildExecutionStreamUrl(id, inputText, token);
      const source = new EventSource(url);
      eventSourceRef.current = source;

      const eventNames: ExecutionEvent['eventType'][] = [
        'WORKFLOW_START',
        'NODE_START',
        'NODE_PROGRESS',
        'NODE_SUCCESS',
        'NODE_ERROR',
        'WORKFLOW_COMPLETE',
      ];

      const handle = (raw: MessageEvent) => {
        const event = parseEvent(raw);
        if (!event) return;

        if (event.eventType === 'WORKFLOW_START') {
          appendLog({ title: '工作流启动', description: '工作流开始执行', status: 'process' });
        }

        if (event.eventType === 'NODE_START' && event.nodeId) {
          setNodeRunStatus(event.nodeId, 'RUNNING', event.message);
          appendLog({
            title: event.nodeName || event.nodeId,
            description: event.message || '节点开始执行',
            status: 'process',
          });
        }

        if (event.eventType === 'NODE_PROGRESS' && event.nodeId) {
          setNodeRunStatus(event.nodeId, 'RUNNING', event.message);
        }

        if (event.eventType === 'NODE_SUCCESS' && event.nodeId) {
          setNodeRunStatus(event.nodeId, 'SUCCESS', event.message);
          appendLog({
            title: event.nodeName || event.nodeId,
            description: event.message || '执行成功',
            status: 'finish',
          });
        }

        if (event.eventType === 'NODE_ERROR' && event.nodeId) {
          setNodeRunStatus(event.nodeId, 'FAILED', event.message);
          appendLog({
            title: event.nodeName || event.nodeId,
            description: event.message || '执行失败',
            status: 'error',
          });
        }

        if (event.eventType === 'WORKFLOW_COMPLETE') {
          const success = event.status === 'SUCCESS';
          setWorkflowStatus(success ? 'SUCCESS' : 'FAILED');
          if (typeof event.data === 'string') {
            setAudioUrl(event.data);
          }
          appendLog({
            title: '工作流完成',
            description: event.message || '执行完成',
            status: success ? 'finish' : 'error',
          });
          setRunning(false);
          closeStream();
        }
      };

      eventNames.forEach((name) => source.addEventListener(name, handle));
      source.onerror = () => {
        setRunning(false);
        setWorkflowStatus('FAILED');
        appendLog({ title: '连接异常', description: 'SSE 已断开', status: 'error' });
        closeStream();
      };
    } catch (error) {
      setRunning(false);
      setWorkflowStatus('FAILED');
      apiMessage.error(error instanceof Error ? error.message : '执行失败');
      closeStream();
    }
  };

  return (
    <Drawer
      title="调试抽屉"
      placement="bottom"
      height="40vh"
      open={open}
      onClose={() => {
        closeStream();
        onClose();
      }}
    >
      {contextHolder}
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Text>执行状态：</Text>
          <Tag
            color={
              workflowStatus === 'RUNNING'
                ? 'processing'
                : workflowStatus === 'SUCCESS'
                  ? 'success'
                  : workflowStatus === 'FAILED'
                    ? 'error'
                    : 'default'
            }
          >
            {workflowStatus}
          </Tag>
        </Space>
        <Input.TextArea
          rows={3}
          value={inputText}
          onChange={(event) => setInputText(event.target.value)}
          placeholder="输入调试文本"
        />
        <Button type="primary" loading={running} onClick={runWithSSE}>
          执行工作流
        </Button>
        <Steps
          direction="vertical"
          size="small"
          items={logs.map((item) => ({
            title: item.title,
            description: item.description,
            status: item.status,
          }))}
        />
        <AudioPlayer audioUrl={audioUrl} />
      </Space>
    </Drawer>
  );
}

export default DebugDrawer;
