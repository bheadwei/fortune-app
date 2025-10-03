#!/usr/bin/env python3
"""
系統檢查腳本 - 驗證環境和服務狀態
"""

import os
import sys
import asyncio
import requests
from pathlib import Path

# 添加後端路徑到 Python 路徑
backend_path = Path(__file__).parent.parent / "backend"
sys.path.insert(0, str(backend_path))

try:
    from app.core.config import settings
    from app.services.gemini_service import GeminiService
    from app.utils.cost_tracker import CostTracker
except ImportError as e:
    print(f"❌ 導入錯誤: {e}")
    sys.exit(1)


async def check_environment():
    """檢查環境變數"""
    print("🔍 檢查環境變數...")

    checks = {
        "GEMINI_API_KEY": settings.GEMINI_API_KEY,
        "SECRET_KEY": settings.SECRET_KEY,
        "DATABASE_URL": settings.DATABASE_URL,
    }

    all_good = True
    for key, value in checks.items():
        if value and len(str(value)) > 10:
            print(f"  ✅ {key}: 已設置")
        else:
            print(f"  ❌ {key}: 未設置或過短")
            all_good = False

    return all_good


async def check_gemini_api():
    """檢查 Gemini API 連接"""
    print("🤖 檢查 Gemini API 連接...")

    try:
        gemini_service = GeminiService()
        # 簡單測試
        result = await gemini_service.text_model.generate_content_async("測試")
        print("  ✅ Gemini API 連接正常")
        return True
    except Exception as e:
        print(f"  ❌ Gemini API 連接失敗: {e}")
        return False


async def check_database():
    """檢查資料庫連接"""
    print("🗄️ 檢查資料庫連接...")

    try:
        from app.core.database import engine
        with engine.connect() as connection:
            result = connection.execute("SELECT 1")
            print("  ✅ 資料庫連接正常")
            return True
    except Exception as e:
        print(f"  ❌ 資料庫連接失敗: {e}")
        return False


async def check_api_endpoints():
    """檢查 API 端點"""
    print("🌐 檢查 API 端點...")

    base_url = "http://localhost:8000"
    endpoints = [
        "/health",
        "/ping",
        "/",
    ]

    all_good = True
    for endpoint in endpoints:
        try:
            response = requests.get(f"{base_url}{endpoint}", timeout=5)
            if response.status_code == 200:
                print(f"  ✅ {endpoint}: 正常")
            else:
                print(f"  ⚠️ {endpoint}: HTTP {response.status_code}")
                all_good = False
        except Exception as e:
            print(f"  ❌ {endpoint}: 連接失敗 ({e})")
            all_good = False

    return all_good


def check_file_structure():
    """檢查文件結構"""
    print("📁 檢查文件結構...")

    required_files = [
        "backend/app/main.py",
        "backend/app/core/config.py",
        "backend/app/services/gemini_service.py",
        "frontend/package.json",
        "frontend/src/App.tsx",
        "database/init.sql",
        "docker-compose.yml",
    ]

    base_path = Path(__file__).parent.parent
    all_good = True

    for file_path in required_files:
        full_path = base_path / file_path
        if full_path.exists():
            print(f"  ✅ {file_path}")
        else:
            print(f"  ❌ {file_path}: 文件不存在")
            all_good = False

    return all_good


async def main():
    """主檢查函數"""
    print("🚀 Fortune App 系統檢查開始")
    print("=" * 50)

    checks = [
        ("文件結構", check_file_structure()),
        ("環境變數", await check_environment()),
        ("Gemini API", await check_gemini_api()),
        ("資料庫", await check_database()),
        ("API 端點", await check_api_endpoints()),
    ]

    print("\n📋 檢查結果摘要:")
    print("-" * 30)

    passed = 0
    total = len(checks)

    for name, result in checks:
        status = "✅ 通過" if result else "❌ 失敗"
        print(f"{name}: {status}")
        if result:
            passed += 1

    print("-" * 30)
    print(f"總計: {passed}/{total} 項檢查通過")

    if passed == total:
        print("🎉 所有檢查通過！系統準備就緒。")
        return 0
    else:
        print("⚠️ 部分檢查失敗，請檢查上述問題。")
        return 1


if __name__ == "__main__":
    try:
        exit_code = asyncio.run(main())
        sys.exit(exit_code)
    except KeyboardInterrupt:
        print("\n⏹️ 檢查被中斷")
        sys.exit(1)
    except Exception as e:
        print(f"\n💥 檢查過程中發生錯誤: {e}")
        sys.exit(1)