import { create } from 'zustand';
import { listLLMConfigs, type LLMConfigItem } from '../api/llmConfig';

interface LLMConfigState {
  configs: LLMConfigItem[];
  loading: boolean;
  fetchConfigs: () => Promise<void>;
}

export const useLLMConfigStore = create<LLMConfigState>((set) => ({
  configs: [],
  loading: false,
  fetchConfigs: async () => {
    set({ loading: true });
    try {
      const configs = await listLLMConfigs();
      set({ configs });
    } catch {
      set({ configs: [] });
    } finally {
      set({ loading: false });
    }
  },
}));
