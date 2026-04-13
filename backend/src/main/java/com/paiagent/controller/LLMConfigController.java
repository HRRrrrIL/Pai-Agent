package com.paiagent.controller;

import com.paiagent.common.Result;
import com.paiagent.entity.LLMGlobalConfig;
import com.paiagent.service.LLMGlobalConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "全局LLM配置接口")
@RestController
@RequestMapping("/api/llm-config")
public class LLMConfigController {

    @Autowired
    private LLMGlobalConfigService llmGlobalConfigService;

    @Operation(summary = "获取所有配置列表")
    @GetMapping
    public Result<List<LLMGlobalConfig>> listAll() {
        return Result.success(llmGlobalConfigService.list());
    }

    @Operation(summary = "获取指定提供商的配置列表")
    @GetMapping("/{provider}")
    public Result<List<LLMGlobalConfig>> listByProvider(@PathVariable String provider) {
        return Result.success(llmGlobalConfigService.listByProvider(provider));
    }

    @Operation(summary = "获取配置详情")
    @GetMapping("/detail/{id}")
    public Result<LLMGlobalConfig> getById(@PathVariable Long id) {
        LLMGlobalConfig config = llmGlobalConfigService.getById(id);
        if (config == null) return Result.error("配置不存在");
        return Result.success(config);
    }

    @Operation(summary = "保存配置")
    @PostMapping
    public Result<LLMGlobalConfig> saveConfig(@RequestBody LLMGlobalConfig config) {
        try {
            return Result.success(llmGlobalConfigService.saveConfig(config));
        } catch (IllegalArgumentException e) {
            return Result.error("保存配置失败: " + e.getMessage());
        } catch (DuplicateKeyException e) {
            return Result.error("保存配置失败: 同一供应商下的配置别名不能重复");
        }
    }

    @Operation(summary = "删除配置")
    @DeleteMapping("/{id}")
    public Result<Void> deleteConfig(@PathVariable Long id) {
        llmGlobalConfigService.deleteConfig(id);
        return Result.success();
    }

    @Operation(summary = "设置默认配置")
    @PostMapping("/{id}/default")
    public Result<Void> setDefaultConfig(@PathVariable Long id) {
        try {
            llmGlobalConfigService.setDefaultConfig(id);
            return Result.success();
        } catch (Exception e) {
            return Result.error("设置默认配置失败: " + e.getMessage());
        }
    }
}
