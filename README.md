# 面相算命系統 (Fortune App)

## 專案概述
AI驅動的面相算命系統，整合面相分析、紫微斗數、八字、塔羅牌等多種算命技術，提供即時、便捷的算命體驗。

## 技術架構
- **前端**: React 18 + TypeScript + 暗黑主題UI
- **後端**: FastAPI + Python 3.11
- **資料庫**: PostgreSQL 15
- **AI服務**: Google Gemini API
- **部署**: Docker Compose (本地部署)

## 核心功能 (MVP)
1. 📸 面相分析 (照片上傳 + AI分析)
2. ⭐ 紫微斗數排盤與解讀
3. 🃏 塔羅牌占卜
4. ⚡ 即時算命分析 (< 10秒響應)
5. 📊 詳細文字報告 + 圖表呈現
6. 💰 按次付費系統

## 商業模式
- **營收模式**: 按次付費 + 廣告收入
- **目標用戶**: 1萬用戶 (4週內)
- **獲客策略**: KOL合作推廣
- **差異化**: 即時方便，統合多種算命服務

## 開發時程 (4週)
- **Week 1**: 基礎架構建立
- **Week 2**: 核心功能開發
- **Week 3**: 用戶體驗優化
- **Week 4**: 部署和上線準備

## 快速開始
```bash
# 啟動開發環境
docker-compose up -d

# 前端開發
cd frontend && npm start

# 後端開發
cd backend && uvicorn main:app --reload
```

## 專案結構
```
fortune-app/
├── frontend/          # React前端應用
├── backend/           # FastAPI後端服務
├── database/          # 資料庫初始化腳本
├── docker/           # Docker配置文件
├── docs/             # 專案文檔
└── docker-compose.yml
```

## 關鍵指標監控
- 📈 付費轉換率目標: > 1%
- ⚡ 響應時間: < 10秒
- 💰 每日API成本控制
- 📱 用戶留存率追蹤

## 開發者
作者: bheadwei
開發模式: 單人全端開發