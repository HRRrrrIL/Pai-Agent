package com.paiagent.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("execution_record")
public class ExecutionRecord {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long flowId;
    private String inputData;
    private String outputData;
    private String status;
    private String nodeResults;
    private String errorMessage;
    private Integer duration;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime executedAt;

    @TableLogic
    private Integer deleted;
}
