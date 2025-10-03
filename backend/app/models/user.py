"""
用戶資料模型
"""

from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime

from app.core.database import Base


class User(Base):
    """用戶模型"""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    last_login = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)

    # 關聯關係
    analysis_records = relationship("AnalysisRecord", back_populates="user")
    payments = relationship("Payment", back_populates="user")
    api_usage_stats = relationship("ApiUsageStats", back_populates="user")

    def __repr__(self):
        return f"<User(id={self.id}, email='{self.email}')>"