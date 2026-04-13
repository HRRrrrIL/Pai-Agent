package com.paiagent.engine.executor.impl;

import com.paiagent.dto.ExecutionEvent;
import com.paiagent.engine.executor.NodeExecutor;
import com.paiagent.engine.model.WorkflowNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Consumer;

/**
 * Mock TTS Node Executor
 * Simulates text-to-speech audio synthesis, returning a mock audio URL.
 */
@Slf4j
@Component
public class MockTTSNodeExecutor implements NodeExecutor {

    @Override
    @SuppressWarnings("unchecked")
    public Map<String, Object> execute(WorkflowNode node, Map<String, Object> input,
                                        Consumer<ExecutionEvent> progressCallback) throws Exception {
        String text = extractInputText(node, input);
        log.info("[Mock TTS] text length={}, preview={}", text.length(),
                text.substring(0, Math.min(80, text.length())));

        if (progressCallback != null) {
            Map<String, Object> progressData = new HashMap<>();
            progressData.put("textLength", text.length());
            progressCallback.accept(ExecutionEvent.nodeProgress(
                    node.getId(), node.getType(), "正在合成音频...", progressData));
        }

        // Simulate synthesis delay
        Thread.sleep(500);

        String uuid = UUID.randomUUID().toString().substring(0, 8);
        String mockAudioUrl = "https://mock.paiagent.com/audio/mock_" + uuid + ".wav";

        Map<String, Object> output = new HashMap<>();
        output.put("audioUrl", mockAudioUrl);
        output.put("fileName", "mock_" + uuid + ".wav");
        output.put("output", mockAudioUrl);
        output.put("chunks", 1);
        output.put("textLength", text.length());

        return output;
    }

    @Override
    public Map<String, Object> execute(WorkflowNode node, Map<String, Object> input) throws Exception {
        return execute(node, input, null);
    }

    @SuppressWarnings("unchecked")
    private String extractInputText(WorkflowNode node, Map<String, Object> input) {
        Map<String, Object> data = node.getData();

        // Try extracting from inputParams config
        if (data != null) {
            List<Map<String, Object>> inputParams = (List<Map<String, Object>>) data.get("inputParams");
            if (inputParams != null) {
                for (Map<String, Object> param : inputParams) {
                    String paramName = (String) param.get("name");
                    if ("text".equals(paramName)) {
                        String type = (String) param.get("type");
                        if ("input".equals(type)) {
                            return (String) param.get("value");
                        } else if ("reference".equals(type)) {
                            String referenceNode = (String) param.get("referenceNode");
                            if (referenceNode != null && referenceNode.contains(".")) {
                                String[] parts = referenceNode.split("\\.");
                                String paramKey = parts[parts.length - 1];
                                Object value = input.get(paramKey);
                                if (value instanceof String) return (String) value;
                            }
                        }
                    }
                }
            }
        }

        // Fallback: try common keys
        Object text = input.get("output");
        if (text instanceof String && !((String) text).isEmpty()) return (String) text;

        text = input.get("response");
        if (text instanceof String && !((String) text).isEmpty()) return (String) text;

        text = input.get("input");
        if (text instanceof String && !((String) text).isEmpty()) return (String) text;

        text = input.get("text");
        if (text instanceof String) return (String) text;

        return "[Mock TTS] No input text available";
    }

    @Override
    public String getSupportedNodeType() {
        return "tts";
    }
}
