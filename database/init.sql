-- Fortune App 資料庫初始化腳本
-- 作者: bheadwei

-- 創建資料庫 (如果使用 Docker Compose，這個會自動創建)
-- CREATE DATABASE fortune_db;

-- 連接到 fortune_db
\c fortune_db;

-- 創建擴展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 用戶表
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,

    -- 索引
    CONSTRAINT email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- 分析記錄表
CREATE TABLE IF NOT EXISTS analysis_records (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    analysis_type VARCHAR(50) NOT NULL CHECK (analysis_type IN ('face', 'ziwei', 'tarot')),
    input_data JSONB NOT NULL DEFAULT '{}',
    result_data JSONB NOT NULL DEFAULT '{}',
    is_paid BOOLEAN DEFAULT false,
    payment_id VARCHAR(255),
    cost DECIMAL(10,4) DEFAULT 0.0, -- API 成本追蹤
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 付費記錄表
CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    analysis_id INTEGER NOT NULL REFERENCES analysis_records(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(50) DEFAULT 'credit_card',
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled', 'refunded')),
    transaction_id VARCHAR(255) UNIQUE,
    external_payment_id VARCHAR(255), -- 第三方支付系統 ID
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 系統監控表
CREATE TABLE IF NOT EXISTS system_metrics (
    id SERIAL PRIMARY KEY,
    metric_type VARCHAR(50) NOT NULL,
    metric_value DECIMAL(10,4) NOT NULL,
    metadata JSONB DEFAULT '{}',
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- API 使用統計表
CREATE TABLE IF NOT EXISTS api_usage_stats (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    api_type VARCHAR(50) NOT NULL, -- 'gemini', 'payment', etc.
    calls_count INTEGER NOT NULL DEFAULT 0,
    total_cost DECIMAL(10,4) NOT NULL DEFAULT 0.0,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- 防重複約束
    UNIQUE(user_id, api_type, date)
);

-- 用戶會話表 (可選，用於追蹤用戶活動)
CREATE TABLE IF NOT EXISTS user_sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true
);

-- 創建更新時間觸發器函數
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 為需要的表創建更新時間觸發器
CREATE TRIGGER update_analysis_records_updated_at
    BEFORE UPDATE ON analysis_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at
    BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_api_usage_stats_updated_at
    BEFORE UPDATE ON api_usage_stats
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 插入初始系統指標
INSERT INTO system_metrics (metric_type, metric_value, metadata) VALUES
('daily_api_budget', 100.0, '{"currency": "USD", "description": "Daily API cost budget"}'),
('max_api_calls_per_user_daily', 10, '{"description": "Maximum API calls per user per day"}'),
('conversion_rate_target', 0.01, '{"description": "Target payment conversion rate (1%)"}');

-- 創建視圖：用戶統計
CREATE OR REPLACE VIEW user_stats AS
SELECT
    u.id,
    u.email,
    u.created_at,
    COUNT(ar.id) as total_analysis,
    COUNT(CASE WHEN ar.is_paid = true THEN 1 END) as paid_analysis,
    COALESCE(SUM(p.amount), 0) as total_spent,
    COUNT(CASE WHEN ar.analysis_type = 'face' THEN 1 END) as face_analysis_count,
    COUNT(CASE WHEN ar.analysis_type = 'ziwei' THEN 1 END) as ziwei_analysis_count,
    COUNT(CASE WHEN ar.analysis_type = 'tarot' THEN 1 END) as tarot_analysis_count
FROM users u
LEFT JOIN analysis_records ar ON u.id = ar.user_id
LEFT JOIN payments p ON u.id = p.user_id AND p.status = 'completed'
GROUP BY u.id, u.email, u.created_at;

-- 創建視圖：每日統計
CREATE OR REPLACE VIEW daily_stats AS
SELECT
    DATE(ar.created_at) as analysis_date,
    COUNT(*) as total_analysis,
    COUNT(CASE WHEN ar.is_paid = true THEN 1 END) as paid_analysis,
    ROUND(COUNT(CASE WHEN ar.is_paid = true THEN 1 END)::numeric / COUNT(*)::numeric * 100, 2) as conversion_rate,
    SUM(ar.cost) as total_api_cost,
    COUNT(CASE WHEN ar.analysis_type = 'face' THEN 1 END) as face_count,
    COUNT(CASE WHEN ar.analysis_type = 'ziwei' THEN 1 END) as ziwei_count,
    COUNT(CASE WHEN ar.analysis_type = 'tarot' THEN 1 END) as tarot_count
FROM analysis_records ar
GROUP BY DATE(ar.created_at)
ORDER BY analysis_date DESC;

-- 創建用於清理過期會話的函數
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM user_sessions WHERE expires_at < CURRENT_TIMESTAMP;
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- 創建基本索引
CREATE INDEX IF NOT EXISTS idx_analysis_user_id ON analysis_records(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_type ON analysis_records(analysis_type);
CREATE INDEX IF NOT EXISTS idx_analysis_created_at ON analysis_records(created_at);
CREATE INDEX IF NOT EXISTS idx_analysis_is_paid ON analysis_records(is_paid);

CREATE INDEX IF NOT EXISTS idx_payment_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payment_created_at ON payments(created_at);

CREATE INDEX IF NOT EXISTS idx_metrics_type ON system_metrics(metric_type);
CREATE INDEX IF NOT EXISTS idx_metrics_recorded_at ON system_metrics(recorded_at);

CREATE INDEX IF NOT EXISTS idx_usage_user_date ON api_usage_stats(user_id, date);
CREATE INDEX IF NOT EXISTS idx_usage_api_type ON api_usage_stats(api_type);
CREATE INDEX IF NOT EXISTS idx_usage_date ON api_usage_stats(date);

CREATE INDEX IF NOT EXISTS idx_session_token ON user_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_session_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_session_expires_at ON user_sessions(expires_at);

-- 創建復合索引優化查詢性能
CREATE INDEX IF NOT EXISTS idx_analysis_records_composite ON analysis_records(user_id, created_at DESC, is_paid);
CREATE INDEX IF NOT EXISTS idx_payments_composite ON payments(user_id, status, created_at DESC);

-- 插入測試數據 (僅開發環境)
-- 注意：生產環境中應該移除這部分
DO $$
BEGIN
    IF current_setting('server_version_num')::integer >= 120000 THEN
        -- PostgreSQL 12+ 支持
        INSERT INTO users (email, hashed_password) VALUES
        ('test@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3xChLR/6X2') -- password: test123
        ON CONFLICT (email) DO NOTHING;
    END IF;
END $$;

-- 授予權限 (如果需要特定用戶)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO fortune_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO fortune_user;

-- 完成初始化
SELECT 'Database initialized successfully!' as status;