"""
付費記錄資料模型
"""

from sqlalchemy import Column, Integer, String, DateTime, DECIMAL, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.core.database import Base


class Payment(Base):
    """付費記錄模型"""
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    analysis_id = Column(Integer, ForeignKey("analysis_records.id"), nullable=False)
    amount = Column(DECIMAL(10, 2), nullable=False)
    payment_method = Column(String(50), default="credit_card", nullable=False)
    status = Column(String(20), default="pending", nullable=False, index=True)  # pending, completed, failed, cancelled, refunded
    transaction_id = Column(String(255), unique=True, nullable=True, index=True)
    external_payment_id = Column(String(255), nullable=True)  # 第三方支付系統 ID
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, nullable=True)

    # 關聯關係
    user = relationship("User", back_populates="payments")
    analysis = relationship("AnalysisRecord", back_populates="payments")

    def __repr__(self):
        return f"<Payment(id={self.id}, amount={self.amount}, status='{self.status}')>"