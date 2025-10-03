"""
付費系統 API 路由
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.models.analysis import AnalysisRecord
from app.models.payment import Payment
from app.services.payment_service import PaymentService
from app.api.schemas import PaymentRequest, PaymentResponse, PaymentStatus
from app.api.routes.auth import get_current_user_id

router = APIRouter()


@router.post("/initiate", response_model=PaymentResponse)
async def initiate_payment(
    request: PaymentRequest,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    """
    發起付費流程

    Args:
        request: 付費請求 (analysis_id)
        user_id: 當前用戶 ID
    """
    # 檢查分析記錄是否存在
    analysis = db.query(AnalysisRecord).filter(
        AnalysisRecord.id == request.analysis_id,
        AnalysisRecord.user_id == user_id
    ).first()

    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="分析記錄不存在"
        )

    if analysis.is_paid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="該分析已經付費，無需重複付費"
        )

    try:
        payment_service = PaymentService()

        # 建立付費記錄
        payment = Payment(
            user_id=user_id,
            analysis_id=request.analysis_id,
            amount=request.amount,
            payment_method=request.payment_method or "credit_card",
            status="pending"
        )
        db.add(payment)
        db.commit()
        db.refresh(payment)

        # 生成付費連結或處理付費
        payment_result = await payment_service.create_payment(
            payment_id=payment.id,
            amount=request.amount,
            analysis_type=analysis.analysis_type,
            return_url=request.return_url,
            cancel_url=request.cancel_url
        )

        # 更新付費記錄
        payment.transaction_id = payment_result.get("transaction_id")
        db.commit()

        return PaymentResponse(
            payment_id=payment.id,
            transaction_id=payment.transaction_id,
            payment_url=payment_result.get("payment_url"),
            amount=payment.amount,
            status="pending",
            message="付費連結已生成，請完成付費"
        )

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"付費發起失敗: {str(e)}"
        )


@router.post("/callback")
async def payment_callback(
    transaction_id: str,
    status: str,
    amount: Optional[float] = None,
    db: Session = Depends(get_db)
):
    """
    付費回調處理 (第三方支付系統回調)

    Args:
        transaction_id: 交易 ID
        status: 付費狀態 (success/failed/cancelled)
        amount: 付費金額
    """
    try:
        # 查找付費記錄
        payment = db.query(Payment).filter(
            Payment.transaction_id == transaction_id
        ).first()

        if not payment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="付費記錄不存在"
            )

        payment_service = PaymentService()

        if status == "success":
            # 付費成功，更新記錄
            payment.status = "completed"

            # 解鎖對應的分析結果
            analysis = db.query(AnalysisRecord).filter(
                AnalysisRecord.id == payment.analysis_id
            ).first()

            if analysis:
                analysis.is_paid = True
                analysis.payment_id = str(payment.id)

            # 記錄成功的付費
            await payment_service.handle_successful_payment(payment.id)

            db.commit()

            return {"status": "success", "message": "付費成功"}

        elif status == "failed":
            # 付費失敗
            payment.status = "failed"
            db.commit()
            return {"status": "failed", "message": "付費失敗"}

        elif status == "cancelled":
            # 付費取消
            payment.status = "cancelled"
            db.commit()
            return {"status": "cancelled", "message": "付費已取消"}

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"付費回調處理失敗: {str(e)}"
        )


@router.get("/status/{payment_id}", response_model=PaymentStatus)
async def get_payment_status(
    payment_id: int,
    user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    """
    查詢付費狀態

    Args:
        payment_id: 付費記錄 ID
        user_id: 當前用戶 ID
    """
    payment = db.query(Payment).filter(
        Payment.id == payment_id,
        Payment.user_id == user_id
    ).first()

    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="付費記錄不存在"
        )

    return PaymentStatus(
        payment_id=payment.id,
        transaction_id=payment.transaction_id,
        status=payment.status,
        amount=payment.amount,
        created_at=payment.created_at,
        analysis_id=payment.analysis_id
    )


@router.get("/history")
async def get_payment_history(
    user_id: int = Depends(get_current_user_id),
    limit: int = 20,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    """
    查詢付費歷史

    Args:
        user_id: 當前用戶 ID
        limit: 查詢數量限制
        offset: 查詢偏移量
    """
    payments = db.query(Payment).filter(
        Payment.user_id == user_id
    ).order_by(Payment.created_at.desc()).offset(offset).limit(limit).all()

    return {
        "payments": [
            {
                "payment_id": p.id,
                "analysis_id": p.analysis_id,
                "amount": p.amount,
                "status": p.status,
                "payment_method": p.payment_method,
                "created_at": p.created_at
            }
            for p in payments
        ],
        "total": db.query(Payment).filter(Payment.user_id == user_id).count()
    }