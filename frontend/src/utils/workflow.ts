import type { XYPosition } from '@xyflow/react';
import { NODE_TEMPLATES } from '../constants/nodeDefinitions';
import type { AppNodeData, WorkflowEdge, WorkflowNode } from '../types/workflow';

export function createNode(nodeType: AppNodeData['nodeType'], position: XYPosition): WorkflowNode {
  const template = NODE_TEMPLATES.find((item) => item.key === nodeType);
  if (!template) {
    throw new Error(`未知节点类型: ${nodeType}`);
  }

  return {
    id: `${nodeType}-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    type: template.flowType,
    position,
    data: {
      label: template.label,
      nodeType: nodeType,
      description: template.description,
      runStatus: 'IDLE',
      ...template.defaults,
    },
  };
}

export function createDefaultFlow(): { nodes: WorkflowNode[]; edges: WorkflowEdge[] } {
  const input = createNode('input', { x: 80, y: 220 });
  const llm = createNode('deepseek', { x: 320, y: 220 });
  const tts = createNode('tts', { x: 560, y: 220 });
  const output = createNode('output', { x: 800, y: 220 });

  return {
    nodes: [input, llm, tts, output],
    edges: [
      { id: `${input.id}-${llm.id}`, source: input.id, target: llm.id, animated: true },
      { id: `${llm.id}-${tts.id}`, source: llm.id, target: tts.id, animated: true },
      { id: `${tts.id}-${output.id}`, source: tts.id, target: output.id, animated: true },
    ],
  };
}

function guessNodeType(flowNodeType: string): WorkflowNode['type'] {
  if (flowNodeType === 'input') return 'inputNode';
  if (flowNodeType === 'output') return 'outputNode';
  if (flowNodeType === 'tts') return 'toolNode';
  return 'llmNode';
}

export function serializeFlow(nodes: WorkflowNode[], edges: WorkflowEdge[]): string {
  const payload = {
    nodes: nodes.map((node) => {
      const common = {
        id: node.id,
        type: node.data.nodeType,
        position: node.position,
      };
      if (node.data.nodeType === 'input') {
        return {
          ...common,
          data: { label: node.data.label },
        };
      }
      if (node.data.nodeType === 'output') {
        return {
          ...common,
          data: {
            label: node.data.label,
            responseContent: node.data.responseContent || '{{output}}',
            outputParams: [{ name: 'audioUrl', type: 'reference', referenceNode: 'tts.audioUrl' }],
          },
        };
      }
      if (node.data.nodeType === 'tts') {
        return {
          ...common,
          data: {
            label: node.data.label,
            voice: node.data.voice || 'Cherry',
            inputParams: [{ name: 'text', type: 'reference', referenceNode: 'llm.output' }],
            outputParams: [{ name: 'audioUrl' }],
          },
        };
      }
      return {
        ...common,
        data: {
          label: node.data.label,
          model: node.data.model || 'mock-model',
          prompt: node.data.prompt || '{{user_input}}',
          inputParams: [{ name: 'user_input', type: 'reference', referenceNode: 'input.user_input' }],
          outputParams: [{ name: 'output' }],
        },
      };
    }),
    edges: edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle || null,
      targetHandle: edge.targetHandle || null,
    })),
  };
  return JSON.stringify(payload);
}

export function deserializeFlow(flowData: string): { nodes: WorkflowNode[]; edges: WorkflowEdge[] } {
  const parsed = JSON.parse(flowData) as {
    nodes: Array<{ id: string; type: AppNodeData['nodeType']; position: XYPosition; data: Record<string, unknown> }>;
    edges: WorkflowEdge[];
  };

  const nodes: WorkflowNode[] = parsed.nodes.map((node) => ({
    id: node.id,
    type: guessNodeType(node.type),
    position: node.position,
    data: {
      label: String(node.data.label ?? node.type),
      nodeType: node.type,
      model: typeof node.data.model === 'string' ? node.data.model : undefined,
      prompt: typeof node.data.prompt === 'string' ? node.data.prompt : undefined,
      voice: typeof node.data.voice === 'string' ? node.data.voice : undefined,
      responseContent: typeof node.data.responseContent === 'string' ? node.data.responseContent : undefined,
      runStatus: 'IDLE',
    },
  }));

  return { nodes, edges: parsed.edges };
}
