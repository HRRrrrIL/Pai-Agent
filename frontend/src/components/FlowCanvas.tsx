import { useCallback, useMemo, type DragEvent } from 'react';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type NodeMouseHandler,
} from '@xyflow/react';
import { nodeTypes } from '../nodes/registry';
import { useWorkflowStore } from '../store/workflowStore';
import type { AppNodeData, WorkflowEdge, WorkflowNode } from '../types/workflow';

function FlowInner() {
  const reactFlow = useReactFlow();
  const nodes = useWorkflowStore((state) => state.nodes);
  const edges = useWorkflowStore((state) => state.edges);
  const onNodesChange = useWorkflowStore((state) => state.onNodesChange);
  const onEdgesChange = useWorkflowStore((state) => state.onEdgesChange);
  const onConnect = useWorkflowStore((state) => state.onConnect);
  const addNode = useWorkflowStore((state) => state.addNode);
  const selectNode = useWorkflowStore((state) => state.selectNode);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/paiagent-node') as AppNodeData['nodeType'];
      if (!type) return;
      const position = reactFlow.screenToFlowPosition({ x: event.clientX, y: event.clientY });
      addNode(type, position);
    },
    [addNode, reactFlow],
  );

  const handleNodeClick = useMemo<NodeMouseHandler<WorkflowNode>>(
    () => (_event, node) => {
      selectNode(node.id);
    },
    [selectNode],
  );

  return (
    <div style={{ width: '100%', height: '100%' }} onDrop={handleDrop} onDragOver={(e) => e.preventDefault()}>
      <ReactFlow<WorkflowNode, WorkflowEdge>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes as never}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onPaneClick={() => selectNode(null)}
        onNodeClick={handleNodeClick}
        fitView
      >
        <Background />
        <MiniMap />
        <Controls />
      </ReactFlow>
    </div>
  );
}

function FlowCanvas() {
  return <FlowInner />;
}

export default FlowCanvas;
