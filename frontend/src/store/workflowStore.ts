import { create } from 'zustand';
import type { Connection, EdgeChange, NodeChange, XYPosition } from '@xyflow/react';
import { addEdge, applyEdgeChanges, applyNodeChanges } from '@xyflow/react';
import type { AppNodeData, WorkflowEdge, WorkflowNode } from '../types/workflow';
import { createDefaultFlow, createNode, deserializeFlow } from '../utils/workflow';

interface WorkflowState {
  workflowId: number | null;
  workflowName: string;
  workflowDescription: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  setWorkflowMeta: (name: string, description: string) => void;
  setWorkflowId: (id: number | null) => void;
  setFlow: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => void;
  loadFromFlowData: (flowData: string) => void;
  resetDefaultFlow: () => void;
  onNodesChange: (changes: NodeChange<WorkflowNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<WorkflowEdge>[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (nodeType: AppNodeData['nodeType'], position: XYPosition) => void;
  selectNode: (nodeId: string | null) => void;
  updateSelectedNodeData: (patch: Partial<AppNodeData>) => void;
  setNodeRunStatus: (nodeId: string, status: AppNodeData['runStatus'], message?: string) => void;
  clearNodeRunStatus: () => void;
}

const defaultFlow = createDefaultFlow();

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  workflowId: null,
  workflowName: 'AI 播客流图执行面板',
  workflowDescription: '输入文本 -> 大模型 -> 超拟人音频合成 -> 输出音频',
  nodes: defaultFlow.nodes,
  edges: defaultFlow.edges,
  selectedNodeId: null,
  setWorkflowMeta: (name, description) => set({ workflowName: name, workflowDescription: description }),
  setWorkflowId: (id) => set({ workflowId: id }),
  setFlow: (nodes, edges) => set({ nodes, edges }),
  loadFromFlowData: (flowData) => {
    const parsed = deserializeFlow(flowData);
    set({ nodes: parsed.nodes, edges: parsed.edges, selectedNodeId: null });
  },
  resetDefaultFlow: () => {
    const flow = createDefaultFlow();
    set({ nodes: flow.nodes, edges: flow.edges, selectedNodeId: null, workflowId: null });
  },
  onNodesChange: (changes) => {
    set((state) => ({ nodes: applyNodeChanges(changes, state.nodes) }));
  },
  onEdgesChange: (changes) => {
    set((state) => ({ edges: applyEdgeChanges(changes, state.edges) }));
  },
  onConnect: (connection) => {
    set((state) => ({ edges: addEdge({ ...connection, animated: true }, state.edges) }));
  },
  addNode: (nodeType, position) => {
    const node = createNode(nodeType, position);
    set((state) => ({ nodes: [...state.nodes, node] }));
  },
  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
  updateSelectedNodeData: (patch) => {
    const selectedNodeId = get().selectedNodeId;
    if (!selectedNodeId) return;
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === selectedNodeId ? { ...node, data: { ...node.data, ...patch } } : node,
      ),
    }));
  },
  setNodeRunStatus: (nodeId, status, message) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, runStatus: status, lastMessage: message } } : node,
      ),
    }));
  },
  clearNodeRunStatus: () => {
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: { ...node.data, runStatus: 'IDLE', lastMessage: undefined },
      })),
    }));
  },
}));
