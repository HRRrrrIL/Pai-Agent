package com.paiagent.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.paiagent.entity.LLMGlobalConfig;
import com.paiagent.mapper.LLMGlobalConfigMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LLMGlobalConfigService extends ServiceImpl<LLMGlobalConfigMapper, LLMGlobalConfig> {

    public List<LLMGlobalConfig> listByProvider(String provider) {
        LambdaQueryWrapper<LLMGlobalConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LLMGlobalConfig::getProvider, provider)
               .orderByDesc(LLMGlobalConfig::getIsDefault)
               .orderByDesc(LLMGlobalConfig::getUpdatedAt);
        return this.list(wrapper);
    }

    public LLMGlobalConfig getDefaultConfig(String provider) {
        LambdaQueryWrapper<LLMGlobalConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LLMGlobalConfig::getProvider, provider)
               .eq(LLMGlobalConfig::getIsDefault, 1);
        return this.getOne(wrapper);
    }

    @Transactional
    public void setDefaultConfig(Long id) {
        LLMGlobalConfig config = this.getById(id);
        if (config == null) throw new RuntimeException("配置不存在");

        LambdaUpdateWrapper<LLMGlobalConfig> clearWrapper = new LambdaUpdateWrapper<>();
        clearWrapper.eq(LLMGlobalConfig::getProvider, config.getProvider())
                    .set(LLMGlobalConfig::getIsDefault, 0);
        this.update(clearWrapper);

        config.setIsDefault(1);
        this.updateById(config);
    }

    @Transactional
    public LLMGlobalConfig saveConfig(LLMGlobalConfig config) {
        if (config.getProvider() == null || config.getProvider().isBlank())
            throw new IllegalArgumentException("供应商不能为空");
        if (config.getConfigName() == null || config.getConfigName().isBlank())
            throw new IllegalArgumentException("配置别名不能为空");
        if (config.getApiUrl() == null || config.getApiUrl().isBlank())
            throw new IllegalArgumentException("API 地址不能为空");
        if (config.getApiKey() == null || config.getApiKey().isBlank())
            throw new IllegalArgumentException("API 密钥不能为空");
        if (config.getModel() == null || config.getModel().isBlank())
            throw new IllegalArgumentException("模型名称不能为空");

        // Purge soft-deleted duplicate
        LLMGlobalConfig existing = baseMapper.findAnyByProviderAndConfigName(config.getProvider(), config.getConfigName());
        if (existing != null) {
            boolean sameRecord = config.getId() != null && config.getId().equals(existing.getId());
            if (!sameRecord && existing.getDeleted() != null && existing.getDeleted() == 1) {
                baseMapper.hardDeleteById(existing.getId());
            }
        }

        long count = this.count(new LambdaQueryWrapper<LLMGlobalConfig>()
                .eq(LLMGlobalConfig::getProvider, config.getProvider()));

        if (config.getId() == null) {
            if (count == 0) config.setIsDefault(1);
            else if (config.getIsDefault() == null) config.setIsDefault(0);
            this.save(config);
        } else {
            if (config.getIsDefault() != null && config.getIsDefault() == 1) {
                LambdaUpdateWrapper<LLMGlobalConfig> clearWrapper = new LambdaUpdateWrapper<>();
                clearWrapper.eq(LLMGlobalConfig::getProvider, config.getProvider())
                           .ne(LLMGlobalConfig::getId, config.getId())
                           .set(LLMGlobalConfig::getIsDefault, 0);
                this.update(clearWrapper);
            }
            this.updateById(config);
        }
        return config;
    }

    @Transactional
    public void deleteConfig(Long id) {
        LLMGlobalConfig config = this.getById(id);
        if (config == null) return;

        String provider = config.getProvider();
        boolean wasDefault = config.getIsDefault() == 1;
        baseMapper.hardDeleteById(id);

        if (wasDefault) {
            List<LLMGlobalConfig> remaining = this.listByProvider(provider);
            if (!remaining.isEmpty()) {
                LLMGlobalConfig newDefault = remaining.get(0);
                newDefault.setIsDefault(1);
                this.updateById(newDefault);
            }
        }
    }
}
