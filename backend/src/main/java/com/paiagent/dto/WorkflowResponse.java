package com.paiagent.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class WorkflowResponse {
    private Long id;
    private String name;
    private String description;
    private String flowData;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
