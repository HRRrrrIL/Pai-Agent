-- PaiAgent-One Database Schema

CREATE DATABASE IF NOT EXISTS paiagent DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE paiagent;

-- Workflow table
CREATE TABLE IF NOT EXISTS workflow (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
    name VARCHAR(255) NOT NULL COMMENT 'Workflow name',
    description TEXT COMMENT 'Description',
    flow_data JSON NOT NULL COMMENT 'Workflow config (nodes + edges)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_created_at (created_at),
    INDEX idx_updated_at (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Node definition table
CREATE TABLE IF NOT EXISTS node_definition (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    node_type VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL COMMENT 'LLM / TOOL / IO',
    icon VARCHAR(255),
    input_schema JSON,
    output_schema JSON,
    config_schema JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Execution record table
CREATE TABLE IF NOT EXISTS execution_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flow_id BIGINT NOT NULL,
    input_data JSON,
    output_data JSON,
    status VARCHAR(50) NOT NULL COMMENT 'SUCCESS / FAILED',
    node_results JSON,
    error_message TEXT,
    duration INT COMMENT 'ms',
    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_flow_id (flow_id),
    INDEX idx_executed_at (executed_at),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- LLM global config table
CREATE TABLE IF NOT EXISTS llm_global_config (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,
    config_name VARCHAR(100) NOT NULL,
    api_url VARCHAR(255) NOT NULL,
    api_key TEXT NOT NULL,
    model VARCHAR(100) NOT NULL,
    temperature DECIMAL(3,2) DEFAULT 0.7,
    is_default TINYINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    UNIQUE KEY uk_provider_config_name (provider, config_name),
    INDEX idx_provider (provider),
    INDEX idx_is_default (is_default)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Preset node definitions
INSERT INTO node_definition (node_type, display_name, category, icon, input_schema, output_schema, config_schema) VALUES
('input', '输入', 'IO', 'inbox',
 '{"type":"object","properties":{}}',
 '{"type":"object","properties":{"input":{"type":"string"}}}',
 '{}'),

('output', '输出', 'IO', 'export',
 '{"type":"object","properties":{"input":{"type":"string"}}}',
 '{"type":"object","properties":{"output":{"type":"string"}}}',
 '{}'),

('deepseek', 'DeepSeek', 'LLM', 'robot',
 '{"type":"object","properties":{"input":{"type":"string"}}}',
 '{"type":"object","properties":{"output":{"type":"string"},"tokens":{"type":"number"}}}',
 '{"type":"object","properties":{"prompt":{"type":"string"},"temperature":{"type":"number","default":0.7}}}'),

('qwen', '通义千问', 'LLM', 'star',
 '{"type":"object","properties":{"input":{"type":"string"}}}',
 '{"type":"object","properties":{"output":{"type":"string"},"tokens":{"type":"number"}}}',
 '{"type":"object","properties":{"prompt":{"type":"string"},"temperature":{"type":"number","default":0.7}}}'),

('ai_ping', 'AI Ping', 'LLM', 'thunderbolt',
 '{"type":"object","properties":{"input":{"type":"string"}}}',
 '{"type":"object","properties":{"output":{"type":"string"},"tokens":{"type":"number"}}}',
 '{"type":"object","properties":{"prompt":{"type":"string"},"temperature":{"type":"number","default":0.7}}}'),

('zhipu', '智谱', 'LLM', 'bulb',
 '{"type":"object","properties":{"input":{"type":"string"}}}',
 '{"type":"object","properties":{"output":{"type":"string"},"tokens":{"type":"number"}}}',
 '{"type":"object","properties":{"prompt":{"type":"string"},"temperature":{"type":"number","default":0.7}}}'),

('tts', '超拟人音频合成', 'TOOL', 'sound',
 '{"type":"object","properties":{"text":{"type":"string"}}}',
 '{"type":"object","properties":{"audioUrl":{"type":"string"}}}',
 '{"type":"object","properties":{"voice":{"type":"string","default":"Cherry"}}}');
