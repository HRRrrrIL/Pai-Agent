import {
  AudioOutlined,
  RobotOutlined,
  UploadOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import type { CSSProperties, ReactNode } from 'react';
import type { AppNodeData } from '../types/workflow';

type NodeTemplate = {
  key: AppNodeData['nodeType'];
  label: string;
  description: string;
  color: string;
  icon: (props: { style?: CSSProperties }) => ReactNode;
  flowType: 'inputNode' | 'llmNode' | 'toolNode' | 'outputNode';
  defaults?: Partial<AppNodeData>;
};

const DEFAULT_PROMPT = '请将以下用户输入改写为自然、有感染力的播客口播稿：{{user_input}}';

export const NODE_TEMPLATES: NodeTemplate[] = [
  {
    key: 'input',
    label: '用户输入',
    description: '工作流起点',
    color: '#52c41a',
    icon: UploadOutlined,
    flowType: 'inputNode',
  },
  {
    key: 'deepseek',
    label: 'DeepSeek',
    description: '大模型文本生成',
    color: '#1677ff',
    icon: RobotOutlined,
    flowType: 'llmNode',
    defaults: {
      model: 'deepseek-chat',
      prompt: DEFAULT_PROMPT,
    },
  },
  {
    key: 'qwen',
    label: '通义千问',
    description: '大模型文本生成',
    color: '#1677ff',
    icon: RobotOutlined,
    flowType: 'llmNode',
    defaults: {
      model: 'qwen-plus',
      prompt: DEFAULT_PROMPT,
    },
  },
  {
    key: 'tts',
    label: '超拟人音频合成',
    description: '文本转语音',
    color: '#fa8c16',
    icon: AudioOutlined,
    flowType: 'toolNode',
    defaults: {
      voice: 'Cherry',
    },
  },
  {
    key: 'output',
    label: '结束节点',
    description: '输出最终结果',
    color: '#722ed1',
    icon: DownloadOutlined,
    flowType: 'outputNode',
    defaults: {
      responseContent: '{{audioUrl}}',
    },
  },
];

export const NODE_CATEGORIES = {
  llm: ['deepseek', 'qwen'] as AppNodeData['nodeType'][],
  tool: ['tts'] as AppNodeData['nodeType'][],
  io: ['input', 'output'] as AppNodeData['nodeType'][],
};
