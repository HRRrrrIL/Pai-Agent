package com.paiagent.engine.llm;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
public class PromptTemplateService {

    private static final Pattern TEMPLATE_PATTERN = Pattern.compile("\\{\\{(.*?)\\}\\}");

    public String processTemplate(String promptTemplate,
                                  List<Map<String, Object>> inputParams,
                                  Map<String, Object> runtimeInput) {
        if (promptTemplate == null) return "";

        Map<String, String> paramValues = buildParamValues(inputParams, runtimeInput);
        return replaceTemplateVariables(promptTemplate, paramValues);
    }

    @SuppressWarnings("unchecked")
    private Map<String, String> buildParamValues(List<Map<String, Object>> inputParams,
                                                  Map<String, Object> runtimeInput) {
        Map<String, String> paramValues = new HashMap<>();
        if (inputParams == null) return paramValues;

        for (Map<String, Object> param : inputParams) {
            String paramName = (String) param.get("name");
            String paramType = (String) param.get("type");

            if ("input".equals(paramType)) {
                Object value = param.get("value");
                if (value != null) paramValues.put(paramName, value.toString());
            } else if ("reference".equals(paramType)) {
                String reference = (String) param.get("referenceNode");
                if (reference != null && reference.contains(".")) {
                    String[] parts = reference.split("\\.");
                    String refParamName = parts[parts.length - 1];

                    Object refValue = runtimeInput.get(refParamName);
                    if (refValue == null && "user_input".equals(refParamName)) {
                        refValue = runtimeInput.get("input");
                    }
                    if (refValue != null) paramValues.put(paramName, refValue.toString());
                }
            }
        }
        return paramValues;
    }

    private String replaceTemplateVariables(String template, Map<String, String> paramValues) {
        String result = template;
        Matcher matcher = TEMPLATE_PATTERN.matcher(template);
        while (matcher.find()) {
            String paramName = matcher.group(1).trim();
            String paramValue = paramValues.getOrDefault(paramName, "");
            result = result.replace("{{" + paramName + "}}", paramValue);
        }
        return result;
    }
}
