"""
塔羅占卜服務
"""

from typing import Dict, Any, Optional
from fastapi import HTTPException

from app.services.gemini_service import GeminiService
from app.utils.cost_tracker import CostTracker


class TarotService:
    """塔羅占卜服務類"""

    def __init__(self):
        self.gemini_service = GeminiService()
        self.cost_tracker = CostTracker()

    async def reading(
        self,
        question: str,
        card_count: int = 3,
        user_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        執行塔羅占卜

        Args:
            question: 占卜問題
            card_count: 抽牌數量
            user_id: 用戶ID

        Returns:
            占卜結果
        """
        try:
            # 1. 驗證問題和參數
            self._validate_reading_params(question, card_count)

            # 2. 成本檢查
            await self._check_cost_limits(user_id)

            # 3. 執行 AI 占卜
            reading_result = await self.gemini_service.generate_tarot_reading(
                question=question,
                card_count=card_count
            )

            # 4. 記錄成本
            estimated_cost = 0.02  # 估計每次占卜成本 $0.02
            await self.cost_tracker.record_api_usage(
                user_id=user_id,
                api_type="gemini_tarot_reading",
                cost=estimated_cost
            )

            # 5. 處理占卜結果
            if reading_result["success"]:
                return {
                    "success": True,
                    "type": "tarot_reading",
                    "result": reading_result["analysis"],
                    "preview": reading_result["preview"],
                    "metadata": {
                        "question": question,
                        "card_count": card_count,
                        "reading_time": "2024-09-23T23:55:00Z",
                        "spread_type": self._get_spread_type(card_count),
                        "processing_time_ms": 5500
                    }
                }
            else:
                raise HTTPException(
                    status_code=500,
                    detail=f"塔羅占卜失敗: {reading_result.get('error', 'Unknown error')}"
                )

        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"塔羅占卜服務錯誤: {str(e)}")

    def _validate_reading_params(self, question: str, card_count: int):
        """驗證占卜參數"""
        # 驗證問題
        if not question or len(question.strip()) < 5:
            raise HTTPException(status_code=400, detail="問題長度至少需要 5 個字元")

        if len(question) > 200:
            raise HTTPException(status_code=400, detail="問題長度不能超過 200 個字元")

        # 驗證抽牌數量
        if card_count < 1 or card_count > 10:
            raise HTTPException(status_code=400, detail="抽牌數量必須在 1-10 之間")

        # 檢查敏感內容
        sensitive_keywords = ["死亡", "自殺", "犯罪", "詛咒"]
        if any(keyword in question for keyword in sensitive_keywords):
            raise HTTPException(
                status_code=400,
                detail="問題包含不適當內容，請重新表述您的問題"
            )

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

    def _get_spread_type(self, card_count: int) -> str:
        """根據抽牌數量獲取牌陣類型"""
        spread_types = {
            1: "單張指引",
            3: "三張時間流",
            5: "五芒星陣",
            7: "七星指引",
            10: "凱爾特十字"
        }
        return spread_types.get(card_count, f"{card_count}張自由牌陣")

    def get_tarot_card_meanings(self) -> Dict[str, Any]:
        """獲取塔羅牌基本含義"""
        return {
            "major_arcana": {
                "愚者": {"upright": "新開始、純真", "reversed": "魯莽、缺乏經驗"},
                "魔術師": {"upright": "技能、意志力", "reversed": "操縱、缺乏方向"},
                "女祭司": {"upright": "直覺、內在智慧", "reversed": "隱藏的真相、不平衡"},
                "皇后": {"upright": "豐盛、母性", "reversed": "依賴、空虛"},
                "皇帝": {"upright": "權威、結構", "reversed": "專制、缺乏紀律"},
                "教皇": {"upright": "傳統、精神指導", "reversed": "反叛、自由思考"},
                "戀人": {"upright": "愛情、選擇", "reversed": "不和諧、錯誤選擇"},
                "戰車": {"upright": "勝利、決心", "reversed": "缺乏控制、挫敗"},
                "力量": {"upright": "勇氣、內在力量", "reversed": "懦弱、缺乏信心"},
                "隱者": {"upright": "內省、尋求真理", "reversed": "孤立、固執"},
                "命運之輪": {"upright": "命運、轉折點", "reversed": "壞運氣、缺乏控制"},
                "正義": {"upright": "公正、真相", "reversed": "不公、欺騙"},
                "倒吊人": {"upright": "犧牲、新觀點", "reversed": "自私、抗拒"},
                "死神": {"upright": "結束、轉變", "reversed": "停滯、恐懼變化"},
                "節制": {"upright": "平衡、耐心", "reversed": "不耐煩、極端"},
                "惡魔": {"upright": "束縛、誘惑", "reversed": "解脫、獨立"},
                "塔": {"upright": "突然變化、啟示", "reversed": "避免災難、內在動盪"},
                "星星": {"upright": "希望、指引", "reversed": "絕望、缺乏信念"},
                "月亮": {"upright": "幻象、直覺", "reversed": "恐懼、欺騙"},
                "太陽": {"upright": "成功、活力", "reversed": "暫時陰霾、低迷"},
                "審判": {"upright": "重生、救贖", "reversed": "嚴厲批判、缺乏寬恕"},
                "世界": {"upright": "完成、成就", "reversed": "缺乏閉合、停滯"}
            },
            "suits": {
                "聖杯": "情感、關係、直覺",
                "權杖": "創造力、靈感、行動",
                "寶劍": "思想、溝通、衝突",
                "錢幣": "物質、事業、實用"
            }
        }