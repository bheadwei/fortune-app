"""
分析記錄資料模型
"""

from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text, JSON, DECIMAL, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.core.database import Base


class AnalysisRecord(Base):
    """分析記錄模型"""
    __tablename__ = "analysis_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    analysis_type = Column(String(50), nullable=False, index=True)  # face, ziwei, tarot
    input_data = Column(JSON, nullable=False, default=lambda: {})
    result_data = Column(JSON, nullable=False, default=lambda: {})
    is_paid = Column(Boolean, default=False, nullable=False, index=True)
    payment_id = Column(String(255), nullable=True)
    cost = Column(DECIMAL(10, 4), default=0.0, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # 關聯關係
    user = relationship("User", back_populates="analysis_records")
    payments = relationship("Payment", back_populates="analysis")

    def __repr__(self):
        return f"<AnalysisRecord(id={self.id}, type='{self.analysis_type}', user_id={self.user_id})>"