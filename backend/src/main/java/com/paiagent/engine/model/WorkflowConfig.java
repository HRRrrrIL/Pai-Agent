package com.paiagent.engine.model;

import lombok.Data;
import java.util.List;

@Data
public class WorkflowConfig {
    private List<WorkflowNode> nodes;
    private List<WorkflowEdge> edges;
}
