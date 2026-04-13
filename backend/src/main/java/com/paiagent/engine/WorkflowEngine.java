package com.paiagent.engine;

import com.alibaba.fastjson2.JSON;
import com.paiagent.dto.ExecutionEvent;
import com.paiagent.dto.ExecutionResponse;
import com.paiagent.engine.dag.DAGParser;
import com.paiagent.engine.executor.NodeExecutor;
import com.paiagent.engine.executor.NodeExecutorFactory;
import com.paiagent.engine.model.WorkflowConfig;
import com.paiagent.engine.model.WorkflowNode;
import com.paiagent.entity.ExecutionRecord;
import com.paiagent.entity.Workflow;
import com.paiagent.mapper.ExecutionRecordMapper;
import com.paiagent.service.WorkflowService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.function.Consumer;

@Slf4j
@Service
@RequiredArgsConstructor
public class WorkflowEngine {

    private final DAGParser dagParser;
    private final NodeExecutorFactory nodeExecutorFactory;
    private final WorkflowService workflowService;
    private final ExecutionRecordMapper executionRecordMapper;

    public ExecutionResponse execute(Long workflowId, String inputData) {
        return execute(workflowId, inputData, null);
    }

    public ExecutionResponse execute(Long workflowId, String inputData, Consumer<ExecutionEvent> eventCallback) {
        long startTime = System.currentTimeMillis();
        Workflow workflow = workflowService.getById(workflowId);
        if (workflow == null) {
            throw new RuntimeException("工作流不存在: " + workflowId);
        }

        ExecutionRecord record = new ExecutionRecord();
        record.setFlowId(workflowId);
        record.setInputData(inputData);
        record.setStatus("RUNNING");
        executionRecordMapper.insert(record);

        if (eventCallback != null) {
            eventCallback.accept(ExecutionEvent.workflowStart(record.getId()));
        }

        List<ExecutionResponse.NodeResult> nodeResults = new ArrayList<>();
        String finalOutput = null;
        String status = "SUCCESS";
        String errorMessage = null;

        try {
            WorkflowConfig config = JSON.parseObject(workflow.getFlowData(), WorkflowConfig.class);
            List<WorkflowNode> sortedNodes = dagParser.parse(config);

            Map<String, Object> context = new HashMap<>();
            context.put("input", inputData);
            context.put("user_input", inputData);

            for (WorkflowNode node : sortedNodes) {
                String nodeType = node.getType();
                String nodeId = node.getId();
                String nodeName = getNodeName(node);

                if (eventCallback != null) {
                    eventCallback.accept(ExecutionEvent.nodeStart(nodeId, nodeName));
                }

                long nodeStart = System.currentTimeMillis();
                ExecutionResponse.NodeResult nodeResult = new ExecutionResponse.NodeResult();
                nodeResult.setNodeId(nodeId);
                nodeResult.setNodeName(nodeName);
                nodeResult.setInput(JSON.toJSONString(context));

                try {
                    NodeExecutor executor = nodeExecutorFactory.getExecutor(nodeType);
                    Map<String, Object> nodeInput = new HashMap<>(context);

                    Map<String, Object> nodeOutput;
                    if (eventCallback != null) {
                        nodeOutput = executor.execute(node, nodeInput,
                                event -> eventCallback.accept(event));
                    } else {
                        nodeOutput = executor.execute(node, nodeInput);
                    }

                    context.putAll(nodeOutput);

                    int nodeDuration = (int) (System.currentTimeMillis() - nodeStart);
                    nodeResult.setStatus("SUCCESS");
                    nodeResult.setOutput(JSON.toJSONString(nodeOutput));
                    nodeResult.setDuration(nodeDuration);
                    nodeResults.add(nodeResult);

                    if ("output".equals(nodeType)) {
                        finalOutput = nodeOutput.getOrDefault("output", "").toString();
                    }

                    if (eventCallback != null) {
                        eventCallback.accept(ExecutionEvent.nodeSuccess(nodeId, nodeName, nodeOutput, nodeDuration));
                    }

                    log.info("节点 [{}:{}] 执行成功, 耗时 {}ms", nodeId, nodeName, nodeDuration);

                } catch (Exception e) {
                    int nodeDuration = (int) (System.currentTimeMillis() - nodeStart);
                    nodeResult.setStatus("FAILED");
                    nodeResult.setError(e.getMessage());
                    nodeResult.setDuration(nodeDuration);
                    nodeResults.add(nodeResult);

                    if (eventCallback != null) {
                        eventCallback.accept(ExecutionEvent.nodeError(nodeId, nodeName, e.getMessage()));
                    }

                    log.error("节点 [{}:{}] 执行失败: {}", nodeId, nodeName, e.getMessage(), e);
                    status = "FAILED";
                    errorMessage = "节点 " + nodeName + " 执行失败: " + e.getMessage();
                    break;
                }
            }

            if (finalOutput == null && context.containsKey("output")) {
                finalOutput = context.get("output").toString();
            }

        } catch (Exception e) {
            log.error("工作流执行失败: {}", e.getMessage(), e);
            status = "FAILED";
            errorMessage = "工作流执行失败: " + e.getMessage();
        }

        int totalDuration = (int) (System.currentTimeMillis() - startTime);

        record.setStatus(status);
        record.setOutputData(finalOutput);
        record.setNodeResults(JSON.toJSONString(nodeResults));
        record.setErrorMessage(errorMessage);
        record.setDuration(totalDuration);
        executionRecordMapper.updateById(record);

        if (eventCallback != null) {
            eventCallback.accept(ExecutionEvent.workflowComplete(status, finalOutput, totalDuration));
        }

        ExecutionResponse response = new ExecutionResponse();
        response.setExecutionId(record.getId());
        response.setStatus(status);
        response.setNodeResults(nodeResults);
        response.setOutputData(finalOutput);
        response.setDuration(totalDuration);

        log.info("工作流 [{}] 执行完成, 状态: {}, 耗时: {}ms", workflowId, status, totalDuration);
        return response;
    }

    private String getNodeName(WorkflowNode node) {
        if (node.getData() != null && node.getData().containsKey("label")) {
            return node.getData().get("label").toString();
        }
        return node.getType() + "_" + node.getId();
    }
}
