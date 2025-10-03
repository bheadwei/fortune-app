"""
應用程式配置設定
"""

from pydantic_settings import BaseSettings
from typing import List, Union, Any
import os


class Settings(BaseSettings):
    """應用程式設定"""

    # 基本設定
    APP_NAME: str = "Fortune App"
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # 安全設定
    SECRET_KEY: str = "fortune-secret-key-2024-change-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # 資料庫設定
    DATABASE_URL: str = "postgresql://fortune_user:fortune_pass@localhost:5432/fortune_db"

    # CORS 設定 (使用字符串,在 __init__ 中解析)
    CORS_ORIGINS: Union[str, List[str]] = "http://localhost:3000,http://localhost:80"

    # AI API 設定
    GEMINI_API_KEY: str = ""

    # 付費系統設定
    PAYMENT_API_KEY: str = ""
    PAYMENT_MERCHANT_ID: str = ""

    # 成本控制設定
    DAILY_API_BUDGET: float = 100.0
    MAX_API_CALLS_PER_USER_DAILY: int = 10

    # 檔案上傳設定
    MAX_FILE_SIZE_MB: int = 10
    ALLOWED_IMAGE_TYPES: List[str] = ["jpg", "jpeg", "png", "webp"]
    UPLOAD_DIR: str = "uploads"

    # 快取設定
    CACHE_TTL_SECONDS: int = 3600

    # 監控設定
    ENABLE_METRICS: bool = True
    LOG_LEVEL: str = "INFO"

    class Config:
        env_file = ".env"
        case_sensitive = True


# 創建全域設定實例
settings = Settings()

# 解析 CORS_ORIGINS 為列表
if isinstance(settings.CORS_ORIGINS, str):
    settings.CORS_ORIGINS = [origin.strip() for origin in settings.CORS_ORIGINS.split(",")]

# 確保上傳目錄存在
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)