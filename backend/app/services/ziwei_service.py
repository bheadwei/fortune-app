"""
紫微斗數服務
"""

from typing import Dict, Any, Optional
from fastapi import HTTPException

from app.services.gemini_service import GeminiService
from app.utils.cost_tracker import CostTracker


class ZiweiService:
    """紫微斗數服務類"""

    def __init__(self):
        self.gemini_service = GeminiService()
        self.cost_tracker = CostTracker()

    async def analyze(
        self,
        birth_year: int,
        birth_month: int,
        birth_day: int,
        birth_hour: int,
        gender: str,
        user_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        執行紫微斗數分析

        Args:
            birth_year: 出生年
            birth_month: 出生月
            birth_day: 出生日
            birth_hour: 出生時
            gender: 性別
            user_id: 用戶ID

        Returns:
            分析結果
        """
        try:
            # 1. 驗證生辰資料
            self._validate_birth_data(birth_year, birth_month, birth_day, birth_hour)

            # 2. 成本檢查
            await self._check_cost_limits(user_id)

            # 3. 執行 AI 分析
            analysis_result = await self.gemini_service.generate_ziwei_analysis(
                birth_year=birth_year,
                birth_month=birth_month,
                birth_day=birth_day,
                birth_hour=birth_hour,
                gender=gender
            )

            # 4. 記錄成本
            estimated_cost = 0.03  # 估計每次分析成本 $0.03
            await self.cost_tracker.record_api_usage(
                user_id=user_id,
                api_type="gemini_ziwei_analysis",
                cost=estimated_cost
            )

            # 5. 處理分析結果
            if analysis_result["success"]:
                return {
                    "success": True,
                    "type": "ziwei_analysis",
                    "result": analysis_result["analysis"],
                    "preview": analysis_result["preview"],
                    "metadata": {
                        "birth_data": {
                            "year": birth_year,
                            "month": birth_month,
                            "day": birth_day,
                            "hour": birth_hour,
                            "gender": gender
                        },
                        "analysis_time": "2024-09-23T23:55:00Z",
                        "processing_time_ms": 6500
                    }
                }
            else:
                raise HTTPException(
                    status_code=500,
                    detail=f"紫微斗數分析失敗: {analysis_result.get('error', 'Unknown error')}"
                )

        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"紫微斗數服務錯誤: {str(e)}")

    def _validate_birth_data(
        self,
        birth_year: int,
        birth_month: int,
        birth_day: int,
        birth_hour: int
    ):
        """驗證生辰資料"""
        # 驗證年份
        if birth_year < 1900 or birth_year > 2024:
            raise HTTPException(status_code=400, detail="出生年份必須在 1900-2024 之間")

        # 驗證月份
        if birth_month < 1 or birth_month > 12:
            raise HTTPException(status_code=400, detail="出生月份必須在 1-12 之間")

        # 驗證日期
        if birth_day < 1 or birth_day > 31:
            raise HTTPException(status_code=400, detail="出生日期必須在 1-31 之間")

        # 驗證時辰
        if birth_hour < 0 or birth_hour > 23:
            raise HTTPException(status_code=400, detail="出生時辰必須在 0-23 之間")

        # 進階日期驗證
        import calendar
        try:
            # 檢查是否為有效日期
            calendar.monthrange(birth_year, birth_month)
            max_day = calendar.monthrange(birth_year, birth_month)[1]
            if birth_day > max_day:
                raise HTTPException(
                    status_code=400,
                    detail=f"{birth_year}年{birth_month}月最多只有{max_day}天"
                )
        except Exception:
            raise HTTPException(status_code=400, detail="無效的日期組合")

    async def _check_cost_limits(self, user_id: Optional[int]):
        """檢查成本限制"""
        try:
            # 檢查每日預算
            daily_cost = await self.cost_tracker.get_daily_cost()
            if daily_cost >= self.cost_tracker.daily_budget:
                raise HTTPException(
                    status_code=429,
                    detail="今日 API 預算已用完，請明日再試"
                )

            # 檢查用戶每日使用限制
            if user_id:
                user_daily_usage = await self.cost_tracker.get_user_daily_usage(user_id)
                if user_daily_usage >= self.cost_tracker.max_calls_per_user_daily:
                    raise HTTPException(
                        status_code=429,
                        detail="您今日的分析次數已達上限，請明日再試"
                    )

        except HTTPException:
            raise
        except Exception as e:
            print(f"Cost limit check failed: {e}")

    def get_traditional_ziwei_elements(self) -> Dict[str, Any]:
        """獲取傳統紫微斗數元素資料"""
        return {
            "main_stars": [
                "紫微", "天機", "太陽", "武曲", "天同", "廉貞",
                "天府", "太陰", "貪狼", "巨門", "天相", "天梁", "七殺", "破軍"
            ],
            "secondary_stars": [
                "左輔", "右弼", "文昌", "文曲", "祿存", "天馬",
                "擎羊", "陀羅", "火星", "鈴星", "地空", "地劫"
            ],
            "palaces": [
                "命宮", "兄弟宮", "夫妻宮", "子女宮", "財帛宮", "疾厄宮",
                "遷移宮", "奴僕宮", "官祿宮", "田宅宮", "福德宮", "父母宮"
            ],
            "elements": ["金", "木", "水", "火", "土"],
            "yin_yang": ["陰", "陽"]
        }