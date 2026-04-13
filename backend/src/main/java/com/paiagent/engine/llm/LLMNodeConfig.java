package com.paiagent.engine.llm;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class LLMNodeConfig {
    private String provider;
    private String apiUrl;
    private String apiKey;
    private String model;
    private Double temperature;
    private String promptTemplate;
    private List<Map<String, Object>> inputParams;
    private List<Map<String, Object>> outputParams;
    private Long configId;
}
