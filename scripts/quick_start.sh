#!/bin/bash
# Fortune App 快速啟動腳本

set -e

echo "🚀 Fortune App 快速啟動"
echo "========================"

# 檢查 Docker 是否運行
if ! docker --version &> /dev/null; then
    echo "❌ Docker 未安裝或未運行"
    exit 1
fi

# 檢查環境變數文件
if [ ! -f ".env" ]; then
    echo "📋 創建環境變數文件..."
    cp .env.example .env
    echo "✅ 請編輯 .env 文件並填入您的 API 金鑰"
    echo "   特別是 GEMINI_API_KEY"
fi

# 檢查 Gemini API Key
if ! grep -q "AIzaSy" .env; then
    echo "⚠️  請確保在 .env 文件中設置了正確的 GEMINI_API_KEY"
fi

echo "🔧 啟動開發環境..."

# 停止現有容器
echo "停止現有容器..."
docker compose down --remove-orphans

# 構建並啟動服務
echo "構建並啟動服務..."
docker compose up -d --build

# 等待服務啟動
echo "等待服務啟動..."
sleep 10

# 檢查服務狀態
echo "檢查服務狀態..."
docker compose ps

# 檢查 API 健康狀態
echo "檢查 API 健康狀態..."
for i in {1..30}; do
    if curl -s http://localhost:8000/health > /dev/null; then
        echo "✅ 後端 API 已就緒"
        break
    else
        echo "等待後端啟動... ($i/30)"
        sleep 2
    fi

    if [ $i -eq 30 ]; then
        echo "❌ 後端啟動超時"
        echo "請檢查日誌: docker compose logs backend"
        exit 1
    fi
done

# 檢查前端
echo "檢查前端狀態..."
for i in {1..30}; do
    if curl -s http://localhost:3000 > /dev/null; then
        echo "✅ 前端已就緒"
        break
    else
        echo "等待前端啟動... ($i/30)"
        sleep 2
    fi

    if [ $i -eq 30 ]; then
        echo "❌ 前端啟動超時"
        echo "請檢查日誌: docker compose logs frontend"
        exit 1
    fi
done

echo ""
echo "🎉 Fortune App 已成功啟動！"
echo ""
echo "📡 服務端點:"
echo "   前端應用: http://localhost:3000"
echo "   後端 API: http://localhost:8000"
echo "   API 文檔: http://localhost:8000/api/docs"
echo "   資料庫:   localhost:5432"
echo ""
echo "📋 常用命令:"
echo "   查看日誌: docker compose logs -f"
echo "   停止服務: docker compose down"
echo "   重啟服務: docker compose restart"
echo ""
echo "🔧 開發工具:"
echo "   系統檢查: python3 scripts/check_system.py"
echo ""

# 開啟瀏覽器（可選）
if command -v xdg-open > /dev/null; then
    echo "🌐 正在開啟瀏覽器..."
    xdg-open http://localhost:3000
elif command -v open > /dev/null; then
    echo "🌐 正在開啟瀏覽器..."
    open http://localhost:3000
fi

echo "✨ 準備開始您的算命應用開發之旅！"