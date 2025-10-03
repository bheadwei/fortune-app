"""
算命分析 API 路由
"""

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Form
from sqlalchemy.orm import Session
from typing import Optional
import json

from app.core.database import get_db
from app.models.analysis import AnalysisRecord
from app.services.face_analysis import FaceAnalysisService
from app.services.ziwei_service import ZiweiService
from app.services.tarot_service import TarotService
from app.utils.validators import validate_image_file
from app.api.schemas import AnalysisResponse, ZiweiRequest, TarotRequest

router = APIRouter()


@router.post("/face-analysis", response_model=AnalysisResponse)
async def analyze_face(
    image: UploadFile = File(...),
    birth_date: str = Form(...),
    user_id: Optional[int] = Form(None),
    db: Session = Depends(get_db)
):
    """
    面相分析 API

    Args:
        image: 上傳的面相照片
        birth_date: 出生日期 (YYYY-MM-DD)
        user_id: 用戶 ID (可選)
    """
    try:
        # 驗證圖片文件
        validate_image_file(image)

        # 執行面相分析
        analysis_service = FaceAnalysisService()
        result = await analysis_service.analyze(
            image_file=image,
            birth_date=birth_date,
            user_id=user_id
        )

        # 儲存分析記錄
        analysis_record = AnalysisRecord(
            user_id=user_id,
            analysis_type="face",
            input_data={
                "birth_date": birth_date,
                "filename": image.filename
            },
            result_data=result,
            is_paid=True  # 跳過付費，直接解鎖完整結果
        )
        db.add(analysis_record)
        db.commit()

        return AnalysisResponse(
            analysis_id=analysis_record.id,
            type="face_analysis",
            status="completed",
            result=result,
            requires_payment=False,
            message="面相分析完成！已為您解鎖完整報告。"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"分析失敗: {str(e)}")


@router.get("/gemini-ping")
async def gemini_ping():
    """簡易 Gemini 健康檢查: 回傳模型回應前 200 字。"""
    try:
        from app.services.gemini_service import GeminiService
        svc = GeminiService()
        resp = svc._extract_text(svc.text_model.generate_content("ping"))  # type: ignore
        return {"ok": True, "model": "models/gemini-2.5-flash", "preview": (resp or "")[:200]}
    except Exception as e:
        return {"ok": False, "error": str(e)}


@router.post("/ziwei-analysis", response_model=AnalysisResponse)
async def analyze_ziwei(
    request: ZiweiRequest,
    user_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """
    紫微斗數分析 API

    Args:
        request: 紫微斗數分析請求 (包含生辰資料)
        user_id: 用戶 ID (可選)
    """
    try:
        # 執行紫微斗數分析
        ziwei_service = ZiweiService()
        result = await ziwei_service.analyze(
            birth_year=request.birth_year,
            birth_month=request.birth_month,
            birth_day=request.birth_day,
            birth_hour=request.birth_hour,
            gender=request.gender,
            user_id=user_id
        )

        # 儲存分析記錄
        analysis_record = AnalysisRecord(
            user_id=user_id,
            analysis_type="ziwei",
            input_data=request.dict(),
            result_data=result,
            is_paid=True
        )
        db.add(analysis_record)
        db.commit()

        return AnalysisResponse(
            analysis_id=analysis_record.id,
            type="ziwei_analysis",
            status="completed",
            result=result,
            requires_payment=False,
            message="紫微斗數分析完成！已為您解鎖完整報告。"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"紫微斗數分析失敗: {str(e)}")


@router.post("/tarot-reading", response_model=AnalysisResponse)
async def tarot_reading(
    request: TarotRequest,
    user_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """
    塔羅牌占卜 API

    Args:
        request: 塔羅占卜請求 (包含問題和抽牌數量)
        user_id: 用戶 ID (可選)
    """
    try:
        # 執行塔羅占卜
        tarot_service = TarotService()
        result = await tarot_service.reading(
            question=request.question,
            card_count=request.card_count,
            user_id=user_id
        )

        # 儲存分析記錄
        analysis_record = AnalysisRecord(
            user_id=user_id,
            analysis_type="tarot",
            input_data=request.dict(),
            result_data=result,
            is_paid=True
        )
        db.add(analysis_record)
        db.commit()

        return AnalysisResponse(
            analysis_id=analysis_record.id,
            type="tarot_reading",
            status="completed",
            result=result,
            requires_payment=False,
            message="塔羅占卜完成！已為您解鎖完整解讀。"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"塔羅占卜失敗: {str(e)}")


@router.get("/result/{analysis_id}")
async def get_analysis_result(
    analysis_id: int,
    db: Session = Depends(get_db)
):
    """
    查詢分析結果

    Args:
        analysis_id: 分析記錄 ID
    """
    analysis = db.query(AnalysisRecord).filter(
        AnalysisRecord.id == analysis_id
    ).first()

    if not analysis:
        raise HTTPException(status_code=404, detail="分析記錄不存在")

    # 跳過付費，始終返回完整結果

    return {
        "analysis_id": analysis.id,
        "type": analysis.analysis_type,
        "status": "completed",
        "result": analysis.result_data,
        "requires_payment": False,
        "created_at": analysis.created_at
    }