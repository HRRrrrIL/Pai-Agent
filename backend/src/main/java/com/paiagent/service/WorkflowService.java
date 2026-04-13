package com.paiagent.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.paiagent.dto.WorkflowRequest;
import com.paiagent.dto.WorkflowResponse;
import com.paiagent.entity.Workflow;
import com.paiagent.mapper.WorkflowMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class WorkflowService extends ServiceImpl<WorkflowMapper, Workflow> {

    public WorkflowResponse createWorkflow(WorkflowRequest request) {
        Workflow workflow = new Workflow();
        workflow.setName(request.getName());
        workflow.setDescription(request.getDescription());
        workflow.setFlowData(request.getFlowData());
        this.save(workflow);
        return toResponse(workflow);
    }

    public WorkflowResponse updateWorkflow(Long id, WorkflowRequest request) {
        Workflow workflow = this.getById(id);
        if (workflow == null) {
            throw new RuntimeException("工作流不存在");
        }
        workflow.setName(request.getName());
        workflow.setDescription(request.getDescription());
        workflow.setFlowData(request.getFlowData());
        this.updateById(workflow);
        return toResponse(workflow);
    }

    public void deleteWorkflow(Long id) {
        this.removeById(id);
    }

    public WorkflowResponse getWorkflowById(Long id) {
        Workflow workflow = this.getById(id);
        if (workflow == null) {
            throw new RuntimeException("工作流不存在");
        }
        return toResponse(workflow);
    }

    public List<WorkflowResponse> listWorkflows() {
        LambdaQueryWrapper<Workflow> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Workflow::getUpdatedAt);
        return this.list(wrapper).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private WorkflowResponse toResponse(Workflow workflow) {
        WorkflowResponse response = new WorkflowResponse();
        BeanUtils.copyProperties(workflow, response);
        return response;
    }
}
