package com.paiagent.engine.executor.impl;

import com.paiagent.dto.ExecutionEvent;
import com.paiagent.engine.executor.NodeExecutor;
import com.paiagent.engine.llm.PromptTemplateService;
import com.paiagent.engine.model.WorkflowNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

/**
 * Mock LLM Node Executor
 * Handles all LLM node types (deepseek, qwen, zhipu, ai_ping, llm) with mock responses.
 */
@Slf4j
@Component
public class MockLLMNodeExecutor implements NodeExecutor {

    @Autowired
    private PromptTemplateService promptTemplateService;

    @Override
    @SuppressWarnings("unchecked")
    public Map<String, Object> execute(WorkflowNode node, Map<String, Object> input,
                                        Consumer<ExecutionEvent> progressCallback) throws Exception {
        Map<String, Object> data = node.getData();
        String provider = node.getType();
        String model = data != null ? (String) data.getOrDefault("model", "mock-model") : "mock-model";
        String prompt = data != null ? (String) data.get("prompt") : null;
        List<Map<String, Object>> inputParams = data != null ? (List<Map<String, Object>>) data.get("inputParams") : null;

        // Process prompt template
        String processedPrompt = "";
        if (prompt != null) {
            processedPrompt = promptTemplateService.processTemplate(prompt, inputParams, input);
        } else {
            processedPrompt = input.getOrDefault("input", "").toString();
        }

        log.info("[Mock LLM] provider={}, model={}, prompt={}", provider, model,
                processedPrompt.substring(0, Math.min(100, processedPrompt.length())));

        // Simulate network delay
        Thread.sleep(100);

        // Build mock response
        String mockResponse = "[Mock " + provider + " 响应] 模型: " + model
                + ", 输入提示词: " + processedPrompt;

        Map<String, Object> output = new HashMap<>();
        output.put("output", mockResponse);
        output.put("response", mockResponse);
        output.put("tokens", 0);
        output.put("inputTokens", 0);
        output.put("outputTokens", 0);

        // Map to custom output params if defined
        List<Map<String, Object>> outputParams = data != null ? (List<Map<String, Object>>) data.get("outputParams") : null;
        if (outputParams != null) {
            for (Map<String, Object> param : outputParams) {
                String paramName = (String) param.get("name");
                if (paramName != null && !output.containsKey(paramName)) {
                    output.put(paramName, mockResponse);
                }
            }
        }

        return output;
    }

    @Override
    public Map<String, Object> execute(WorkflowNode node, Map<String, Object> input) throws Exception {
        return execute(node, input, null);
    }

    @Override
    public String getSupportedNodeType() {
        return "deepseek";
    }

    @Override
    public List<String> getSupportedNodeTypes() {
        return List.of("deepseek", "qwen", "zhipu", "ai_ping", "llm");
    }
}
