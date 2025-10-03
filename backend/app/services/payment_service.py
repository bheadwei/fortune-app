"""
付費服務
"""

import uuid
from typing import Dict, Any, Optional
from datetime import datetime
from fastapi import HTTPException

from app.core.config import settings


class PaymentService:
    """付費服務類"""

    def __init__(self):
        self.payment_api_key = settings.PAYMENT_API_KEY
        self.merchant_id = settings.PAYMENT_MERCHANT_ID

    async def create_payment(
        self,
        payment_id: int,
        amount: float,
        analysis_type: str,
        return_url: Optional[str] = None,
        cancel_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        創建付費訂單

        Args:
            payment_id: 付費記錄ID
            amount: 付費金額
            analysis_type: 分析類型
            return_url: 成功返回URL
            cancel_url: 取消返回URL

        Returns:
            付費結果
        """
        try:
            # 生成交易ID
            transaction_id = self._generate_transaction_id()

            # 獲取分析類型的中文名稱
            analysis_names = {
                "face": "面相分析",
                "ziwei": "紫微斗數",
                "tarot": "塔羅占卜"
            }
            product_name = analysis_names.get(analysis_type, "算命分析")

            # 模擬第三方支付 API 調用
            # 在實際專案中，這裡會調用真實的支付 API（如綠界、藍新等）
            payment_result = await self._mock_payment_api_call(
                transaction_id=transaction_id,
                amount=amount,
                product_name=product_name,
                return_url=return_url,
                cancel_url=cancel_url
            )

            return {
                "transaction_id": transaction_id,
                "payment_url": payment_result["payment_url"],
                "status": "pending",
                "expires_at": payment_result["expires_at"]
            }

        except Exception as e:
            raise HTTPException(status_code=500, detail=f"付費訂單創建失敗: {str(e)}")

    async def _mock_payment_api_call(
        self,
        transaction_id: str,
        amount: float,
        product_name: str,
        return_url: Optional[str],
        cancel_url: Optional[str]
    ) -> Dict[str, Any]:
        """
        模擬第三方支付 API 調用

        在實際專案中，這裡會整合真實的支付服務
        """
        # 模擬 API 延遲
        import asyncio
        await asyncio.sleep(0.5)

        # 生成模擬的支付URL
        base_url = "https://payment.example.com"
        payment_url = f"{base_url}/pay?txn={transaction_id}&amt={amount}&product={product_name}"

        # 模擬過期時間（15分鐘後）
        expires_at = datetime.utcnow().timestamp() + (15 * 60)

        return {
            "payment_url": payment_url,
            "expires_at": expires_at,
            "gateway": "mock_payment"
        }

    async def handle_payment_callback(
        self,
        transaction_id: str,
        status: str,
        amount: Optional[float] = None,
        external_payment_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        處理支付回調

        Args:
            transaction_id: 交易ID
            status: 支付狀態
            amount: 支付金額
            external_payment_id: 外部支付ID

        Returns:
            處理結果
        """
        try:
            # 驗證回調數據
            if not self._validate_callback_data(transaction_id, status):
                raise HTTPException(status_code=400, detail="無效的回調數據")

            # 根據狀態處理
            if status == "success":
                return await self._handle_successful_payment(
                    transaction_id, amount, external_payment_id
                )
            elif status == "failed":
                return await self._handle_failed_payment(transaction_id)
            elif status == "cancelled":
                return await self._handle_cancelled_payment(transaction_id)
            else:
                raise HTTPException(status_code=400, detail=f"未知的支付狀態: {status}")

        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"支付回調處理失敗: {str(e)}")

    async def _handle_successful_payment(
        self,
        transaction_id: str,
        amount: Optional[float],
        external_payment_id: Optional[str]
    ) -> Dict[str, Any]:
        """處理成功的支付"""
        # 在這裡會更新資料庫中的支付記錄
        # 並解鎖對應的分析結果

        return {
            "status": "success",
            "message": "支付成功",
            "transaction_id": transaction_id,
            "processed_at": datetime.utcnow().isoformat()
        }

    async def _handle_failed_payment(self, transaction_id: str) -> Dict[str, Any]:
        """處理失敗的支付"""
        return {
            "status": "failed",
            "message": "支付失敗",
            "transaction_id": transaction_id,
            "processed_at": datetime.utcnow().isoformat()
        }

    async def _handle_cancelled_payment(self, transaction_id: str) -> Dict[str, Any]:
        """處理取消的支付"""
        return {
            "status": "cancelled",
            "message": "支付已取消",
            "transaction_id": transaction_id,
            "processed_at": datetime.utcnow().isoformat()
        }

    def _validate_callback_data(self, transaction_id: str, status: str) -> bool:
        """驗證回調數據"""
        # 基本驗證
        if not transaction_id or not status:
            return False

        # 驗證交易ID格式
        if not self._is_valid_transaction_id(transaction_id):
            return False

        # 驗證狀態值
        valid_statuses = ["success", "failed", "cancelled"]
        if status not in valid_statuses:
            return False

        return True

    def _is_valid_transaction_id(self, transaction_id: str) -> bool:
        """驗證交易ID格式"""
        # 檢查是否為我們生成的格式
        return (
            len(transaction_id) == 32 and
            transaction_id.startswith("txn_") and
            transaction_id[4:].replace("-", "").isalnum()
        )

    def _generate_transaction_id(self) -> str:
        """生成交易ID"""
        return f"txn_{uuid.uuid4().hex[:28]}"

    async def handle_successful_payment(self, payment_id: int) -> bool:
        """
        處理成功支付的後續操作

        Args:
            payment_id: 支付記錄ID

        Returns:
            處理是否成功
        """
        try:
            # 這裡會記錄支付成功的指標
            # 發送成功通知等
            print(f"Payment {payment_id} processed successfully")
            return True

        except Exception as e:
            print(f"Failed to handle successful payment {payment_id}: {e}")
            return False

    def get_pricing_info(self) -> Dict[str, Any]:
        """
        獲取定價資訊

        Returns:
            定價資訊
        """
        return {
            "analysis_types": {
                "face": {
                    "name": "面相分析",
                    "price": 9.99,
                    "currency": "USD",
                    "description": "AI 智能面相分析，包含性格特質和運勢預測"
                },
                "ziwei": {
                    "name": "紫微斗數",
                    "price": 12.99,
                    "currency": "USD",
                    "description": "傳統紫微斗數排盤與詳細命理解析"
                },
                "tarot": {
                    "name": "塔羅占卜",
                    "price": 7.99,
                    "currency": "USD",
                    "description": "神秘塔羅牌占卜，為您指引人生方向"
                }
            },
            "payment_methods": [
                "credit_card",
                "debit_card",
                "paypal",
                "apple_pay",
                "google_pay"
            ],
            "refund_policy": {
                "refund_window_hours": 24,
                "conditions": "不滿意可在24小時內申請退款"
            }
        }