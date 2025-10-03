"""
面相算命系統 - FastAPI 主應用程式
作者: bheadwei
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
import time

from app.core.config import settings
from app.core.database import engine, Base
from app.api.routes import analysis, auth, payments, health

# 創建資料庫表
Base.metadata.create_all(bind=engine)

# 初始化 FastAPI 應用
app = FastAPI(
    title="Fortune App API",
    description="AI驅動的面相算命系統 API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# 中間件設定
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 在開發環境允許所有 Host，以支援透過前端 Dev Server 代理的請求（Host: backend:8000 等）
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["*"] if settings.ENVIRONMENT == "development" else ["localhost", "127.0.0.1", "0.0.0.0"]
)

# 響應時間監控中間件
@app.middleware("http")
async def add_process_time_header(request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time

    response.headers["X-Process-Time"] = str(process_time)

    # 記錄慢請求
    if process_time > 10:
        print(f"⚠️  Slow request: {request.url} took {process_time:.2f}s")

    return response

# 路由設定
app.include_router(health.router, tags=["health"])
app.include_router(auth.router, prefix="/api/auth", tags=["authentication"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["analysis"])
app.include_router(payments.router, prefix="/api/payments", tags=["payments"])

@app.get("/")
async def root():
    """根路徑 - 系統資訊"""
    return {
        "name": "Fortune App API",
        "version": "1.0.0",
        "description": "AI驅動的面相算命系統",
        "status": "running",
        "docs": "/api/docs"
    }

# 全域錯誤處理
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": True,
            "message": exc.detail,
            "timestamp": int(time.time())
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={
            "error": True,
            "message": "內部伺服器錯誤，請稍後再試",
            "timestamp": int(time.time())
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True if settings.ENVIRONMENT == "development" else False
    )