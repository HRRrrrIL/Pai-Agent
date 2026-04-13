package com.paiagent.controller;

import com.paiagent.common.Result;
import com.paiagent.dto.WorkflowRequest;
import com.paiagent.dto.WorkflowResponse;
import com.paiagent.service.WorkflowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "工作流管理接口")
@RestController
@RequestMapping("/api/workflows")
public class WorkflowController {

    @Autowired
    private WorkflowService workflowService;

    @Operation(summary = "创建工作流")
    @PostMapping
    public Result<WorkflowResponse> createWorkflow(@Valid @RequestBody WorkflowRequest request) {
        return Result.success(workflowService.createWorkflow(request));
    }

    @Operation(summary = "更新工作流")
    @PutMapping("/{id}")
    public Result<WorkflowResponse> updateWorkflow(@PathVariable Long id, @Valid @RequestBody WorkflowRequest request) {
        return Result.success(workflowService.updateWorkflow(id, request));
    }

    @Operation(summary = "删除工作流")
    @DeleteMapping("/{id}")
    public Result<Void> deleteWorkflow(@PathVariable Long id) {
        workflowService.deleteWorkflow(id);
        return Result.success();
    }

    @Operation(summary = "获取工作流详情")
    @GetMapping("/{id}")
    public Result<WorkflowResponse> getWorkflow(@PathVariable Long id) {
        return Result.success(workflowService.getWorkflowById(id));
    }

    @Operation(summary = "查询工作流列表")
    @GetMapping
    public Result<List<WorkflowResponse>> listWorkflows() {
        return Result.success(workflowService.listWorkflows());
    }
}
