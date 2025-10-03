"""
Gemini AI API 服務
"""

import os
import base64
import google.generativeai as genai
from typing import Dict, Any, Optional
from PIL import Image
import io

from app.core.config import settings
import traceback


class GeminiService:
    """Gemini AI 服務類"""

    def __init__(self):
        """初始化 Gemini 服務"""
        if not settings.GEMINI_API_KEY:
            raise ValueError("GEMINI_API_KEY is required")

        genai.configure(api_key=settings.GEMINI_API_KEY)
        # 使用 REST 列表可用的穩定模型名稱
        self.model = genai.GenerativeModel('models/gemini-2.5-flash')
        self.text_model = genai.GenerativeModel('models/gemini-2.5-flash')

    def _extract_text(self, response: Any) -> str:
        """從 Gemini 回應安全提取文字內容。"""
        try:
            if response is None:
                return ""
            text = getattr(response, "text", None)
            if isinstance(text, str):
                return text
            # 有些版本回應在 candidates[0].content.parts
            candidates = getattr(response, "candidates", None)
            if candidates and hasattr(candidates[0], "content"):
                parts = getattr(candidates[0].content, "parts", [])
                combined = "".join(getattr(p, "text", "") for p in parts)
                return combined
            return ""
        except Exception:
            return ""

    def _format_error(self, e: Exception) -> str:
        """格式化錯誤訊息，帶上例外類型。"""
        err_type = type(e).__name__
        msg = str(e) or ""
        return f"{err_type}: {msg}".strip()

    async def analyze_face_image(
        self,
        image_data: bytes,
        birth_date: str,
        additional_info: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        分析面相圖片

        Args:
            image_data: 圖片二進制數據
            birth_date: 出生日期
            additional_info: 額外資訊

        Returns:
            分析結果字典
        """
        try:
            # 處理圖片
            image = Image.open(io.BytesIO(image_data))

            # 優化圖片大小和品質
            if image.size[0] > 1024 or image.size[1] > 1024:
                image.thumbnail((1024, 1024), Image.Resampling.LANCZOS)

            # 建構分析提示詞
            prompt = self._build_face_analysis_prompt(birth_date, additional_info)

            # 呼叫 Gemini API
            response = self.model.generate_content([prompt, image])

            # 解析回應
            response_text = self._extract_text(response)
            analysis_result = self._parse_face_analysis_response(response_text)

            return {
                "success": True,
                "analysis": analysis_result,
                "preview": self._generate_preview(analysis_result)
            }

        except Exception as e:
            print("[GeminiService.analyze_face_image] error:", self._format_error(e))
            traceback.print_exc()
            return {
                "success": False,
                "error": self._format_error(e),
                "analysis": None,
                "preview": "分析過程中發生錯誤，請稍後再試"
            }

    def _build_face_analysis_prompt(
        self,
        birth_date: str,
        additional_info: Optional[Dict[str, Any]] = None
    ) -> str:
        """建構面相分析提示詞。

        注意：避免在 f-string 中直接內嵌 JSON 的花括號，改用佔位字串替換，
        以防止 Python 將花括號視為格式化符號導致 ValueError。
        """

        template = """
作為一位專業的面相學專家，請詳細分析這張面相照片。請提供以下分析：

**基本資訊**
- 出生日期：{BIRTH_DATE}

**面相分析要點**
1. **五官特徵分析**
   - 額頭（智慧宮）：寬度、高度、紋路
   - 眼部（監察官）：形狀、大小、眼神
   - 鼻部（財帛宮）：形狀、高挺度、鼻翼
   - 嘴部（食祿宮）：大小、形狀、嘴角
   - 耳部（採聽官）：大小、位置、厚度

2. **性格特質推斷**
   - 領導能力指數 (0-100)
   - 創造力指數 (0-100)
   - 溝通能力指數 (0-100)
   - 財運傾向指數 (0-100)
   - 感情運指數 (0-100)

3. **運勢預測**
   - 事業運勢：詳細分析
   - 財運分析：理財建議
   - 感情運勢：人際關係
   - 健康運勢：注意事項
   - 貴人運：人脈發展

4. **人生建議**
   - 適合的職業方向
   - 個人發展建議
   - 需要注意的事項

請以專業、準確但不過於絕對的語調回答，強調這是基於面相學傳統理論的分析。
回答請使用繁體中文，並以 JSON 格式結構化回答（以下為結構示意，實際內容請填入）：

{
  "facial_features": {
    "forehead": "額頭分析",
    "eyes": "眼部分析",
    "nose": "鼻部分析",
    "mouth": "嘴部分析",
    "ears": "耳部分析"
  },
  "personality_scores": {
    "leadership": 85,
    "creativity": 70,
    "communication": 90,
    "wealth_potential": 75,
    "relationship": 80
  },
  "fortune_prediction": {
    "career": "事業運勢分析",
    "wealth": "財運分析",
    "relationship": "感情運勢",
    "health": "健康運勢",
    "benefactor": "貴人運"
  },
  "life_advice": {
    "career_direction": ["適合的職業1", "適合的職業2"],
    "development_suggestions": "個人發展建議",
    "precautions": "注意事項"
  }
}
"""

        base_prompt = template.replace("{BIRTH_DATE}", birth_date)

        if additional_info:
            base_prompt += f"\n\n**額外資訊**\n{additional_info}"

        return base_prompt

    def _parse_face_analysis_response(self, response_text: str) -> Dict[str, Any]:
        """解析面相分析回應"""
        try:
            # 嘗試解析 JSON 回應
            import json
            # 清理回應文字，移除可能的 markdown 標記
            cleaned_text = response_text.strip()
            if cleaned_text.startswith('```json'):
                cleaned_text = cleaned_text[7:]
            if cleaned_text.endswith('```'):
                cleaned_text = cleaned_text[:-3]

            parsed_result = json.loads(cleaned_text)
            return parsed_result

        except json.JSONDecodeError:
            # 如果 JSON 解析失敗，回傳結構化的錯誤回應
            return {
                "facial_features": {
                    "overall": response_text[:200] + "..." if len(response_text) > 200 else response_text
                },
                "personality_scores": {
                    "leadership": 75,
                    "creativity": 70,
                    "communication": 80,
                    "wealth_potential": 70,
                    "relationship": 75
                },
                "fortune_prediction": {
                    "overall": "AI 分析結果處理中，請稍後查看完整報告"
                },
                "life_advice": {
                    "general": "建議保持積極心態，持續學習成長"
                },
                "raw_response": response_text
            }

    def _generate_preview(self, analysis_result: Dict[str, Any]) -> str:
        """生成預覽文字"""
        try:
            personality = analysis_result.get("personality_scores", {})

            # 找出最高分的特質
            max_trait = max(personality.items(), key=lambda x: x[1]) if personality else ("leadership", 75)

            trait_names = {
                "leadership": "領導能力",
                "creativity": "創造力",
                "communication": "溝通能力",
                "wealth_potential": "財運潛力",
                "relationship": "人際關係"
            }

            trait_name = trait_names.get(max_trait[0], "綜合能力")

            return f"您的面相顯示出優秀的{trait_name}（{max_trait[1]}分），具有很好的發展潛力。付費查看完整詳細分析..."

        except Exception:
            return "面相分析已完成，您具有獨特的個人特質。付費查看完整詳細報告..."

    async def generate_ziwei_analysis(
        self,
        birth_year: int,
        birth_month: int,
        birth_day: int,
        birth_hour: int,
        gender: str
    ) -> Dict[str, Any]:
        """
        生成紫微斗數分析

        Args:
            birth_year: 出生年
            birth_month: 出生月
            birth_day: 出生日
            birth_hour: 出生時
            gender: 性別

        Returns:
            紫微斗數分析結果
        """
        try:
            prompt = self._build_ziwei_prompt(birth_year, birth_month, birth_day, birth_hour, gender)

            response = self.text_model.generate_content(prompt)

            response_text = self._extract_text(response)
            analysis_result = self._parse_ziwei_response(response_text)

            return {
                "success": True,
                "analysis": analysis_result,
                "preview": self._generate_ziwei_preview(analysis_result)
            }

        except Exception as e:
            print("[GeminiService.generate_ziwei_analysis] error:", self._format_error(e))
            traceback.print_exc()
            return {
                "success": False,
                "error": self._format_error(e),
                "analysis": None,
                "preview": "紫微斗數分析過程中發生錯誤，請稍後再試"
            }

    def _build_ziwei_prompt(
        self,
        birth_year: int,
        birth_month: int,
        birth_day: int,
        birth_hour: int,
        gender: str
    ) -> str:
        """建構紫微斗數分析提示詞"""

        gender_text = "男性" if gender == "male" else "女性"

        return f"""
作為紫微斗數專家，請根據以下生辰資料進行簡要分析：

**生辰資料**
- 出生年：{birth_year}年
- 出生月：{birth_month}月
- 出生日：{birth_day}日
- 出生時：{birth_hour}時
- 性別：{gender_text}

請提供簡明的分析，包含以下內容（請用JSON格式回答，保持簡潔）：

{{
  "main_palace": {{
    "primary_star": "主星名稱（如：紫微、天機等）",
    "interpretation": "命宮主星簡要解讀（200字內）"
  }},
  "key_aspects": {{
    "career": "事業運勢簡述（100字內）",
    "wealth": "財運簡述（100字內）",
    "relationships": "感情運勢簡述（100字內）"
  }},
  "yearly_fortune": "2025年運勢簡要（150字內）",
  "suggestions": "人生發展建議（150字內）"
}}
"""

    def _parse_ziwei_response(self, response_text: str) -> Dict[str, Any]:
        """解析紫微斗數回應"""
        try:
            import json
            cleaned_text = response_text.strip()
            if cleaned_text.startswith('```json'):
                cleaned_text = cleaned_text[7:]
            if cleaned_text.endswith('```'):
                cleaned_text = cleaned_text[:-3]

            return json.loads(cleaned_text)

        except json.JSONDecodeError:
            return {
                "main_palace": {
                    "interpretation": response_text[:300] + "..." if len(response_text) > 300 else response_text
                },
                "yearly_fortune": {
                    "2024": "流年運勢分析中，請查看完整報告"
                },
                "life_guidance": {
                    "general": "建議多關注個人成長與人際關係發展"
                },
                "raw_response": response_text
            }

    def _generate_ziwei_preview(self, analysis_result: Dict[str, Any]) -> str:
        """生成紫微斗數預覽"""
        try:
            main_palace = analysis_result.get("main_palace", {})
            primary_star = main_palace.get("primary_star", "紫微")

            return f"您的命宮主星為{primary_star}，顯示出獨特的命格特質。2024年運勢整體向好，付費查看詳細分析..."

        except Exception:
            return "紫微斗數排盤完成，您的命格獨特且具有發展潛力。付費查看完整命盤解析..."

    async def generate_tarot_reading(
        self,
        question: str,
        card_count: int = 3
    ) -> Dict[str, Any]:
        """
        生成塔羅牌占卜

        Args:
            question: 占卜問題
            card_count: 抽牌數量

        Returns:
            塔羅占卜結果
        """
        try:
            prompt = self._build_tarot_prompt(question, card_count)

            response = self.text_model.generate_content(prompt)

            response_text = self._extract_text(response)
            analysis_result = self._parse_tarot_response(response_text)

            return {
                "success": True,
                "analysis": analysis_result,
                "preview": self._generate_tarot_preview(analysis_result)
            }

        except Exception as e:
            print("[GeminiService.generate_tarot_reading] error:", self._format_error(e))
            traceback.print_exc()
            return {
                "success": False,
                "error": self._format_error(e),
                "analysis": None,
                "preview": "塔羅占卜過程中發生錯誤，請稍後再試"
            }

    def _build_tarot_prompt(self, question: str, card_count: int) -> str:
        """建構塔羅占卜提示詞"""

        card_positions = {
            1: ["現狀"],
            3: ["過去", "現在", "未來"],
            5: ["現狀", "挑戰", "過去影響", "未來可能", "建議行動"],
            7: ["現狀", "挑戰", "遠程過去", "近期過去", "可能未來", "近期未來", "建議"],
            10: ["現狀", "挑戰/阻礙", "遠程過去", "近期過去", "可能結果", "近期未來", "你的方法", "外在影響", "希望/恐懼", "最終結果"]
        }

        positions = card_positions.get(card_count, ["牌位" + str(i+1) for i in range(card_count)])

        return f"""
作為專業塔羅牌解讀師，請為以下問題進行占卜：

**問題**：{question}
**牌陣**：{card_count}張牌

請隨機選擇{card_count}張塔羅牌，並根據牌位進行解讀：
牌位設定：{', '.join(positions)}

**要求**
1. 為每個牌位隨機選擇一張大秘儀或小秘儀塔羅牌
2. 詳細解讀每張牌的含義
3. 結合問題和牌位給出整體指引
4. 提供實用的行動建議

請以JSON格式回答：
{{
  "cards": [
    {{
      "position": "{positions[0] if positions else '牌位1'}",
      "card_name": "塔羅牌名稱",
      "card_type": "大秘儀/小秘儀",
      "upright": true,
      "meaning": "牌義解釋",
      "interpretation": "結合問題的解讀"
    }}
  ],
  "overall_guidance": "整體指引和建議",
  "action_advice": "具體行動建議",
  "timing": "時機建議"
}}
"""

    def _parse_tarot_response(self, response_text: str) -> Dict[str, Any]:
        """解析塔羅占卜回應"""
        try:
            import json
            cleaned_text = response_text.strip()
            if cleaned_text.startswith('```json'):
                cleaned_text = cleaned_text[7:]
            if cleaned_text.endswith('```'):
                cleaned_text = cleaned_text[:-3]

            return json.loads(cleaned_text)

        except json.JSONDecodeError:
            return {
                "cards": [
                    {
                        "position": "整體運勢",
                        "card_name": "星星",
                        "meaning": "希望與指引",
                        "interpretation": response_text[:200] + "..." if len(response_text) > 200 else response_text
                    }
                ],
                "overall_guidance": "塔羅牌為您帶來正面的指引，詳細解讀請查看完整報告",
                "action_advice": "保持積極心態，順應自然發展",
                "raw_response": response_text
            }

    def _generate_tarot_preview(self, analysis_result: Dict[str, Any]) -> str:
        """生成塔羅占卜預覽"""
        try:
            cards = analysis_result.get("cards", [])
            if cards:
                first_card = cards[0]
                card_name = first_card.get("card_name", "神秘牌")
                return f"塔羅牌為您抽到了「{card_name}」，帶來重要的指引訊息。付費查看完整解讀..."
            else:
                return "塔羅牌已為您的問題提供指引，付費查看詳細占卜結果..."

        except Exception:
            return "塔羅占卜完成，牌靈為您帶來重要訊息。付費查看完整解讀..."