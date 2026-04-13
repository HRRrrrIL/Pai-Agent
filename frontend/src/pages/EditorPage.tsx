import { useEffect } from 'react';
import { message } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import WorkbenchLayout from '../layouts/WorkbenchLayout';
import { createWorkflow, getWorkflow, updateWorkflow } from '../api/workflow';
import { useWorkflowStore } from '../store/workflowStore';
import { deserializeFlow, serializeFlow } from '../utils/workflow';

function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [apiMessage, contextHolder] = message.useMessage();
  const workflowId = useWorkflowStore((state) => state.workflowId);
  const setWorkflowId = useWorkflowStore((state) => state.setWorkflowId);
  const setFlow = useWorkflowStore((state) => state.setFlow);
  const setWorkflowMeta = useWorkflowStore((state) => state.setWorkflowMeta);
  const resetDefaultFlow = useWorkflowStore((state) => state.resetDefaultFlow);
  const nodes = useWorkflowStore((state) => state.nodes);
  const edges = useWorkflowStore((state) => state.edges);
  const workflowName = useWorkflowStore((state) => state.workflowName);
  const workflowDescription = useWorkflowStore((state) => state.workflowDescription);

  useEffect(() => {
    if (!id || id === 'new') {
      resetDefaultFlow();
      return;
    }
    const numericId = Number(id);
    if (Number.isNaN(numericId)) return;

    void (async () => {
      try {
        const detail = await getWorkflow(numericId);
        setWorkflowId(detail.id);
        setWorkflowMeta(detail.name, detail.description || '');
        const flow = deserializeFlow(detail.flowData);
        setFlow(flow.nodes, flow.edges);
      } catch (error) {
        apiMessage.error(error instanceof Error ? error.message : '加载工作流失败');
      }
    })();
  }, [id]);

  const handleSave = async () => {
    try {
      const payload = {
        name: workflowName,
        description: workflowDescription,
        flowData: serializeFlow(nodes, edges),
      };
      if (workflowId) {
        await updateWorkflow(workflowId, payload);
        apiMessage.success('工作流保存成功');
      } else {
        const created = await createWorkflow(payload);
        setWorkflowId(created.id);
        apiMessage.success(`工作流创建成功: ${created.id}`);
        navigate(`/editor/${created.id}`, { replace: true });
      }
    } catch (error) {
      apiMessage.error(error instanceof Error ? error.message : '保存失败');
    }
  };

  return (
    <>
      {contextHolder}
      <WorkbenchLayout onSave={handleSave} />
    </>
  );
}

export default EditorPage;
