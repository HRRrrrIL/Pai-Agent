package com.paiagent.engine.model;

import lombok.Data;

@Data
public class WorkflowEdge {
    private String id;
    private String source;
    private String target;
    private String sourceHandle;
    private String targetHandle;
}
