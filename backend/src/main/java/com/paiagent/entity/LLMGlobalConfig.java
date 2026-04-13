package com.paiagent.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("llm_global_config")
public class LLMGlobalConfig {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String provider;
    private String configName;
    private String apiUrl;
    private String apiKey;
    private String model;
    private BigDecimal temperature;
    private Integer isDefault;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
