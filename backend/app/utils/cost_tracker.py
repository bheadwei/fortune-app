"""
成本追蹤工具
"""

from typing import Dict, Any, Optional
from datetime import datetime, date
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import SessionLocal
from app.core.config import settings


class CostTracker:
    """成本追蹤工具類"""

    def __init__(self):
        self.daily_budget = settings.DAILY_API_BUDGET
        self.max_calls_per_user_daily = settings.MAX_API_CALLS_PER_USER_DAILY

    async def record_api_usage(
        self,
        user_id: Optional[int],
        api_type: str,
        cost: float,
        calls_count: int = 1
    ) -> bool:
        """
        記錄 API 使用情況

        Args:
            user_id: 用戶ID
            api_type: API 類型
            cost: 成本
            calls_count: 調用次數

        Returns:
            記錄是否成功
        """
        try:
            with SessionLocal() as db:
                from app.models.api_usage import ApiUsageStats

                today = date.today()

                # 查找或創建今日記錄
                usage_stat = db.query(ApiUsageStats).filter(
                    ApiUsageStats.user_id == user_id,
                    ApiUsageStats.api_type == api_type,
                    ApiUsageStats.date == today
                ).first()

                if usage_stat:
                    # 更新現有記錄
                    usage_stat.calls_count += calls_count
                    usage_stat.total_cost += Decimal(str(cost))
                else:
                    # 創建新記錄
                    usage_stat = ApiUsageStats(
                        user_id=user_id,
                        api_type=api_type,
                        calls_count=calls_count,
                        total_cost=Decimal(str(cost)),
                        date=today
                    )
                    db.add(usage_stat)

                db.commit()
                return True

        except Exception as e:
            print(f"Failed to record API usage: {e}")
            return False

    async def get_daily_cost(self, target_date: Optional[date] = None) -> float:
        """
        獲取每日總成本

        Args:
            target_date: 目標日期，默認今日

        Returns:
            當日總成本
        """
        try:
            with SessionLocal() as db:
                from app.models.api_usage import ApiUsageStats

                target_date = target_date or date.today()

                total_cost = db.query(func.sum(ApiUsageStats.total_cost)).filter(
                    ApiUsageStats.date == target_date
                ).scalar()

                return float(total_cost or 0.0)

        except Exception as e:
            print(f"Failed to get daily cost: {e}")
            return 0.0

    async def get_user_daily_usage(
        self,
        user_id: int,
        target_date: Optional[date] = None
    ) -> int:
        """
        獲取用戶每日使用次數

        Args:
            user_id: 用戶ID
            target_date: 目標日期，默認今日

        Returns:
            當日使用次數
        """
        try:
            with SessionLocal() as db:
                from app.models.api_usage import ApiUsageStats

                target_date = target_date or date.today()

                total_calls = db.query(func.sum(ApiUsageStats.calls_count)).filter(
                    ApiUsageStats.user_id == user_id,
                    ApiUsageStats.date == target_date
                ).scalar()

                return int(total_calls or 0)

        except Exception as e:
            print(f"Failed to get user daily usage: {e}")
            return 0

    async def get_api_usage_stats(
        self,
        user_id: Optional[int] = None,
        api_type: Optional[str] = None,
        days: int = 7
    ) -> Dict[str, Any]:
        """
        獲取 API 使用統計

        Args:
            user_id: 用戶ID（可選）
            api_type: API類型（可選）
            days: 統計天數

        Returns:
            使用統計數據
        """
        try:
            with SessionLocal() as db:
                from app.models.api_usage import ApiUsageStats

                # 計算日期範圍
                end_date = date.today()
                start_date = date.fromordinal(end_date.toordinal() - days)

                query = db.query(ApiUsageStats).filter(
                    ApiUsageStats.date.between(start_date, end_date)
                )

                if user_id:
                    query = query.filter(ApiUsageStats.user_id == user_id)

                if api_type:
                    query = query.filter(ApiUsageStats.api_type == api_type)

                usage_records = query.all()

                # 統計數據
                total_calls = sum(record.calls_count for record in usage_records)
                total_cost = sum(record.total_cost for record in usage_records)

                # 按日期分組
                daily_stats = {}
                for record in usage_records:
                    date_str = record.date.strftime('%Y-%m-%d')
                    if date_str not in daily_stats:
                        daily_stats[date_str] = {
                            'calls': 0,
                            'cost': 0.0,
                            'apis': set()
                        }

                    daily_stats[date_str]['calls'] += record.calls_count
                    daily_stats[date_str]['cost'] += record.total_cost
                    daily_stats[date_str]['apis'].add(record.api_type)

                # 轉換 set 為 list
                for stats in daily_stats.values():
                    stats['apis'] = list(stats['apis'])

                return {
                    'total_calls': total_calls,
                    'total_cost': round(total_cost, 4),
                    'average_cost_per_call': round(total_cost / total_calls, 4) if total_calls > 0 else 0,
                    'daily_stats': daily_stats,
                    'period': {
                        'start_date': start_date.strftime('%Y-%m-%d'),
                        'end_date': end_date.strftime('%Y-%m-%d'),
                        'days': days
                    }
                }

        except Exception as e:
            print(f"Failed to get API usage stats: {e}")
            return {
                'total_calls': 0,
                'total_cost': 0.0,
                'average_cost_per_call': 0.0,
                'daily_stats': {},
                'error': str(e)
            }

    async def check_budget_alerts(self) -> Dict[str, Any]:
        """
        檢查預算警報

        Returns:
            警報狀態
        """
        try:
            daily_cost = await self.get_daily_cost()
            budget_usage_percent = (daily_cost / self.daily_budget) * 100

            alerts = {
                'budget_exceeded': daily_cost >= self.daily_budget,
                'budget_warning': daily_cost >= self.daily_budget * 0.8,
                'daily_cost': daily_cost,
                'daily_budget': self.daily_budget,
                'usage_percent': round(budget_usage_percent, 1),
                'remaining_budget': max(0, self.daily_budget - daily_cost)
            }

            return alerts

        except Exception as e:
            return {
                'error': str(e),
                'budget_exceeded': False,
                'budget_warning': False
            }

    async def get_cost_breakdown_by_api(self, target_date: Optional[date] = None) -> Dict[str, float]:
        """
        獲取按 API 類型分解的成本

        Args:
            target_date: 目標日期

        Returns:
            API 成本分解
        """
        try:
            with SessionLocal() as db:
                from app.models.api_usage import ApiUsageStats

                target_date = target_date or date.today()

                results = db.query(
                    ApiUsageStats.api_type,
                    func.sum(ApiUsageStats.total_cost).label('total_cost')
                ).filter(
                    ApiUsageStats.date == target_date
                ).group_by(ApiUsageStats.api_type).all()

                return {
                    result.api_type: float(result.total_cost)
                    for result in results
                }

        except Exception as e:
            print(f"Failed to get cost breakdown: {e}")
            return {}