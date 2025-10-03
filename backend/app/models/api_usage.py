"""
API 使用統計資料模型
"""

from sqlalchemy import Column, Integer, String, DateTime, Date, DECIMAL, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime, date

from app.core.database import Base


class ApiUsageStats(Base):
    """API 使用統計模型"""
    __tablename__ = "api_usage_stats"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    api_type = Column(String(50), nullable=False, index=True)  # gemini_face_analysis, gemini_ziwei_analysis, etc.
    calls_count = Column(Integer, default=0, nullable=False)
    total_cost = Column(DECIMAL(10, 4), default=0.0, nullable=False)
    date = Column(Date, default=date.today, nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # 防重複約束
    __table_args__ = (
        UniqueConstraint('user_id', 'api_type', 'date', name='unique_user_api_date'),
    )

    # 關聯關係
    user = relationship("User", back_populates="api_usage_stats")

    def __repr__(self):
        return f"<ApiUsageStats(id={self.id}, user_id={self.user_id}, api_type='{self.api_type}', date={self.date})>"


class SystemMetrics(Base):
    """系統監控指標模型"""
    __tablename__ = "system_metrics"

    id = Column(Integer, primary_key=True, index=True)
    metric_type = Column(String(50), nullable=False, index=True)
    metric_value = Column(DECIMAL(10, 4), nullable=False)
    extra_data = Column(String, default="{}", nullable=False)  # JSON 字符串
    recorded_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    def __repr__(self):
        return f"<SystemMetrics(id={self.id}, type='{self.metric_type}', value={self.metric_value})>"