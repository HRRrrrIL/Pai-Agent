package com.paiagent.engine.executor.impl;

import com.paiagent.engine.executor.NodeExecutor;
import com.paiagent.engine.model.WorkflowNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Component
public class OutputNodeExecutor implements NodeExecutor {

    @Override
    @SuppressWarnings("unchecked")
    public Map<String, Object> execute(WorkflowNode node, Map<String, Object> input) {
        Map<String, Object> output = new HashMap<>();
        Map<String, Object> nodeData = node.getData();

        if (nodeData == null) {
            output.put("output", input.getOrDefault("output", input.get("input")));
            return output;
        }

        String responseContent = (String) nodeData.get("responseContent");
        if (responseContent == null || responseContent.isEmpty()) {
            output.put("output", input.getOrDefault("output", input.get("input")));
            return output;
        }

        List<Map<String, Object>> outputParams = (List<Map<String, Object>>) nodeData.get("outputParams");
        Map<String, String> paramValues = new HashMap<>();

        if (outputParams != null) {
            for (Map<String, Object> param : outputParams) {
                String paramName = (String) param.get("name");
                String paramType = (String) param.get("type");

                if ("input".equals(paramType)) {
                    paramValues.put(paramName, (String) param.get("value"));
                } else if ("reference".equals(paramType)) {
                    String reference = (String) param.get("referenceNode");
                    if (reference != null && reference.contains(".")) {
                        String[] parts = reference.split("\\.");
                        String refParamName = parts[parts.length - 1];

                        Object refValue = input.get(refParamName);
                        if (refValue == null && "user_input".equals(refParamName)) {
                            refValue = input.get("input");
                        }
                        if (refValue != null) {
                            paramValues.put(paramName, refValue.toString());
                        }
                    }
                }
            }
        }

        String result = responseContent;
        Pattern pattern = Pattern.compile("\\{\\{(.*?)\\}\\}");
        Matcher matcher = pattern.matcher(responseContent);

        while (matcher.find()) {
            String paramName = matcher.group(1).trim();
            String paramValue = paramValues.getOrDefault(paramName, "");
            result = result.replace("{{" + paramName + "}}", paramValue);
        }

        output.put("output", result);
        return output;
    }

    @Override
    public String getSupportedNodeType() {
        return "output";
    }
}
