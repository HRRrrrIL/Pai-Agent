package com.paiagent.engine.model;

import lombok.Data;
import java.util.Map;

@Data
public class WorkflowNode {
    private String id;
    private String type;
    private Position position;
    private Map<String, Object> data;

    @Data
    public static class Position {
        private Double x;
        private Double y;
    }
}
