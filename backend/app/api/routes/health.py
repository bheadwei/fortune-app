"""
系統健康檢查 API
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import get_db
import time

router = APIRouter()


@router.get("/health")
async def health_check(db: Session = Depends(get_db)):
    """系統健康檢查"""
    try:
        # 檢查資料庫連接（SQLAlchemy 2.0 需使用 text）
        db.execute(text("SELECT 1"))
        db_status = "healthy"
    except Exception:
        db_status = "unhealthy"

    return {
        "status": "healthy" if db_status == "healthy" else "degraded",
        "timestamp": int(time.time()),
        "services": {
            "database": db_status,
            "api": "healthy"
        },
        "version": "1.0.0"
    }


@router.get("/ping")
async def ping():
    """簡單的 ping 檢查"""
    return {"message": "pong", "timestamp": int(time.time())}