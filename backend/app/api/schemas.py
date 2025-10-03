"""
API 資料模型 (Pydantic Schemas)
"""

from pydantic import BaseModel, EmailStr, validator
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum


# 用戶相關 Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str

    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('密碼長度至少需要 8 個字元')
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    expires_in: int
    user_id: int


# 分析相關 Schemas
class AnalysisResponse(BaseModel):
    analysis_id: int
    type: str
    status: str
    result: Dict[str, Any]
    requires_payment: bool
    message: str
    created_at: Optional[datetime] = None


class ZiweiRequest(BaseModel):
    birth_year: int
    birth_month: int
    birth_day: int
    birth_hour: int
    gender: str

    @validator('birth_year')
    def validate_birth_year(cls, v):
        if v < 1900 or v > 2024:
            raise ValueError('出生年份必須在 1900-2024 之間')
        return v

    @validator('birth_month')
    def validate_birth_month(cls, v):
        if v < 1 or v > 12:
            raise ValueError('出生月份必須在 1-12 之間')
        return v

    @validator('birth_day')
    def validate_birth_day(cls, v):
        if v < 1 or v > 31:
            raise ValueError('出生日期必須在 1-31 之間')
        return v

    @validator('birth_hour')
    def validate_birth_hour(cls, v):
        if v < 0 or v > 23:
            raise ValueError('出生時辰必須在 0-23 之間')
        return v

    @validator('gender')
    def validate_gender(cls, v):
        if v not in ['male', 'female']:
            raise ValueError('性別必須為 male 或 female')
        return v


class TarotRequest(BaseModel):
    question: str
    card_count: int = 3

    @validator('question')
    def validate_question(cls, v):
        if len(v.strip()) < 5:
            raise ValueError('問題長度至少需要 5 個字元')
        if len(v) > 200:
            raise ValueError('問題長度不能超過 200 個字元')
        return v.strip()

    @validator('card_count')
    def validate_card_count(cls, v):
        if v < 1 or v > 10:
            raise ValueError('抽牌數量必須在 1-10 之間')
        return v


# 付費相關 Schemas
class PaymentRequest(BaseModel):
    analysis_id: int
    amount: float
    payment_method: Optional[str] = "credit_card"
    return_url: Optional[str] = None
    cancel_url: Optional[str] = None

    @validator('amount')
    def validate_amount(cls, v):
        if v <= 0:
            raise ValueError('付費金額必須大於 0')
        if v > 1000:
            raise ValueError('單次付費金額不能超過 1000')
        return round(v, 2)


class PaymentResponse(BaseModel):
    payment_id: int
    transaction_id: Optional[str]
    payment_url: Optional[str]
    amount: float
    status: str
    message: str


class PaymentStatus(BaseModel):
    payment_id: int
    transaction_id: Optional[str]
    status: str
    amount: float
    created_at: datetime
    analysis_id: int

    class Config:
        from_attributes = True


# 系統監控相關 Schemas
class SystemMetrics(BaseModel):
    daily_api_cost: float
    conversion_rate: float
    error_rate: float
    avg_response_time: float
    active_users: int


class ApiUsageStats(BaseModel):
    user_id: Optional[int]
    today_calls: int
    today_cost: float
    monthly_calls: int
    monthly_cost: float


# 錯誤回應 Schema
class ErrorResponse(BaseModel):
    error: bool = True
    message: str
    timestamp: int
    details: Optional[Dict[str, Any]] = None


# 成功回應 Schema
class SuccessResponse(BaseModel):
    success: bool = True
    message: str
    data: Optional[Dict[str, Any]] = None