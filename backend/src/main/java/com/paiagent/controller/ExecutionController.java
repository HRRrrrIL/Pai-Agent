package com.paiagent.controller;

import com.paiagent.common.Result;
import com.paiagent.dto.ExecutionEvent;
import com.paiagent.dto.ExecutionRequest;
import com.paiagent.dto.ExecutionResponse;
import com.paiagent.engine.WorkflowEngine;
import com.alibaba.fastjson2.JSON;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Slf4j
@RestController
@RequestMapping("/api/workflows")
@RequiredArgsConstructor
public class ExecutionController {

    private final WorkflowEngine workflowEngine;
    private final ExecutorService sseExecutor = Executors.newCachedThreadPool();

    @PostMapping("/{id}/execute")
    public Result<ExecutionResponse> execute(@PathVariable Long id,
                                              @Valid @RequestBody ExecutionRequest request) {
        try {
            ExecutionResponse response = workflowEngine.execute(id, request.getInputData());
            return Result.success(response);
        } catch (Exception e) {
            log.error("工作流执行失败: {}", e.getMessage(), e);
            return Result.error("工作流执行失败: " + e.getMessage());
        }
    }

    @GetMapping(value = "/{id}/execute/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter executeStream(@PathVariable Long id,
                                     @RequestParam String inputData) {
        SseEmitter emitter = new SseEmitter(300000L);

        emitter.onCompletion(() -> log.info("SSE 连接完成, workflowId: {}", id));
        emitter.onTimeout(() -> {
            log.warn("SSE 连接超时, workflowId: {}", id);
            emitter.complete();
        });
        emitter.onError(e -> {
            log.error("SSE 连接错误, workflowId: {}", id, e);
            emitter.complete();
        });

        sseExecutor.submit(() -> {
            try {
                workflowEngine.execute(id, inputData, event -> {
                    try {
                        emitter.send(SseEmitter.event()
                                .name(event.getEventType())
                                .data(JSON.toJSONString(event), MediaType.APPLICATION_JSON));
                    } catch (IOException e) {
                        log.error("SSE 发送事件失败: {}", e.getMessage());
                        emitter.completeWithError(e);
                    }
                });
                emitter.complete();
            } catch (Exception e) {
                log.error("SSE 工作流执行失败: {}", e.getMessage(), e);
                try {
                    ExecutionEvent errorEvent = ExecutionEvent.workflowComplete("FAILED", e.getMessage(), 0);
                    emitter.send(SseEmitter.event()
                            .name("WORKFLOW_COMPLETE")
                            .data(JSON.toJSONString(errorEvent), MediaType.APPLICATION_JSON));
                } catch (IOException ex) {
                    log.error("SSE 发送错误事件失败: {}", ex.getMessage());
                }
                emitter.completeWithError(e);
            }
        });

        return emitter;
    }
}
