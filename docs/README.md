# 面相算命系統 - 開發文檔

## 📋 專案概覽

**面相算命系統** 是一個AI驅動的算命應用，整合面相分析、紫微斗數、塔羅占卜等多種算命技術，提供即時、便捷的算命體驗。

### 🎯 專案目標
- **即時便捷**: 10秒內完成分析
- **商業模式**: 按次付費 + 廣告收入
- **目標用戶**: 4週內達到 1萬用戶
- **差異化優勢**: 統合多種算命服務於一體

## 🏗️ 技術架構

### 前端技術棧
- **React 18** + **TypeScript**
- **Material-UI** (暗黑神秘主題)
- **Framer Motion** (動畫效果)
- **React Query** (狀態管理)
- **Axios** (API 請求)

### 後端技術棧
- **FastAPI** + **Python 3.11**
- **SQLAlchemy** (ORM)
- **PostgreSQL 15** (資料庫)
- **Google Gemini API** (AI分析)
- **JWT** (身份驗證)

### 部署架構
- **Docker Compose** (容器化部署)
- **Nginx** (反向代理，生產環境)
- **本地部署** (地端服務器)

## 🚀 快速開始

### 環境準備
1. 安裝 Docker 和 Docker Compose
2. 複製環境變數文件：
   ```bash
   cp .env.example .env
   ```
3. 填入必要的 API 金鑰：
   - `GEMINI_API_KEY`: Google Gemini API 金鑰
   - `SECRET_KEY`: 應用程式密鑰 (至少32字元)

### 啟動開發環境
```bash
# 啟動所有服務
docker-compose up -d

# 查看服務狀態
docker-compose ps

# 查看日誌
docker-compose logs -f backend
docker-compose logs -f frontend
```

### 服務端點
- **前端**: http://localhost:3000
- **後端 API**: http://localhost:8000
- **API 文檔**: http://localhost:8000/api/docs
- **資料庫**: localhost:5432

## 📁 專案結構

```
fortune-app/
├── frontend/                 # React 前端應用
│   ├── src/
│   │   ├── components/      # 組件
│   │   │   ├── common/      # 共用組件 (進度條、彈窗等)
│   │   │   ├── analysis/    # 分析相關組件
│   │   │   └── layout/      # 布局組件
│   │   ├── pages/           # 頁面組件
│   │   ├── hooks/           # 自定義 Hook
│   │   ├── services/        # API 服務
│   │   ├── utils/           # 工具函數
│   │   └── styles/          # 樣式和主題
│   ├── public/              # 靜態資源
│   └── package.json
├── backend/                  # FastAPI 後端服務
│   ├── app/
│   │   ├── api/            # API 路由
│   │   ├── core/           # 核心設定
│   │   ├── models/         # 資料模型
│   │   ├── services/       # 業務邏輯服務
│   │   └── utils/          # 工具函數
│   ├── tests/              # 測試文件
│   └── requirements.txt
├── database/                # 資料庫相關
│   └── init.sql            # 初始化腳本
├── docker/                  # Docker 配置
├── docs/                    # 專案文檔
└── docker-compose.yml       # 容器編排
```

## 🔌 API 設計

### 認證相關
- `POST /api/auth/register` - 用戶註冊
- `POST /api/auth/login` - 用戶登入
- `GET /api/auth/me` - 取得當前用戶資訊

### 分析相關
- `POST /api/analysis/face-analysis` - 面相分析
- `POST /api/analysis/ziwei-analysis` - 紫微斗數分析
- `POST /api/analysis/tarot-reading` - 塔羅占卜
- `GET /api/analysis/result/{analysis_id}` - 查詢分析結果

### 付費相關
- `POST /api/payments/initiate` - 發起付費
- `POST /api/payments/callback` - 付費回調
- `GET /api/payments/status/{payment_id}` - 查詢付費狀態
- `GET /api/payments/history` - 付費歷史

### 系統監控
- `GET /health` - 系統健康檢查
- `GET /ping` - 簡單連通性測試

## 🗄️ 資料庫設計

### 核心資料表
- **users**: 用戶基本資料
- **analysis_records**: 分析記錄
- **payments**: 付費記錄
- **system_metrics**: 系統監控指標
- **api_usage_stats**: API 使用統計

### 關鍵視圖
- **user_stats**: 用戶統計視圖
- **daily_stats**: 每日統計視圖

## 🎨 前端設計規範

### 暗黑神秘主題
- **主色調**: 紫色 (#8B5CF6) - 神秘感
- **輔助色**: 金色 (#F59E0B) - 神秘感
- **背景**: 深藍黑漸層 (#0F0F23 → #1E1B4B)
- **文字**: 白色/灰白色系

### 動畫效果
- **淡入動畫**: 頁面載入
- **上滑動畫**: 卡片出現
- **神秘光暈**: 重要元素
- **進度動畫**: 分析過程

### 用戶體驗
- **一次性流程**: 簡化操作步驟
- **進度反饋**: 即時顯示分析進度
- **響應式設計**: 支援各種設備
- **錯誤處理**: 友善的錯誤提示

## 🔒 安全考量

### 資料保護
- **照片處理**: 分析完成後立即刪除
- **隱私聲明**: 明確告知資料使用方式
- **HTTPS**: 所有通訊加密

### 身份驗證
- **JWT Token**: 無狀態身份驗證
- **密碼加密**: bcrypt 雜湊加密
- **會話管理**: 自動過期機制

### API 安全
- **CORS 設定**: 限制跨域請求
- **速率限制**: 防止濫用
- **輸入驗證**: 嚴格參數驗證

## 📊 監控與分析

### 關鍵指標
- **付費轉換率**: 目標 > 1%
- **API 響應時間**: 目標 < 10秒
- **每日API成本**: 預算控制
- **用戶留存率**: 次日留存追蹤

### 監控工具
- **健康檢查**: 系統狀態監控
- **錯誤追蹤**: 異常記錄
- **性能監控**: 響應時間統計
- **成本追蹤**: API 使用成本

## 🧪 測試策略

### 單元測試
```bash
# 後端測試
cd backend && pytest

# 前端測試
cd frontend && npm test
```

### 整合測試
- API 端點測試
- 資料庫操作測試
- 第三方服務整合測試

### 手動測試
- 用戶流程測試
- 跨瀏覽器相容性
- 響應式設計測試

## 🚀 部署指南

### 開發環境
```bash
docker-compose up -d
```

### 生產環境
```bash
docker-compose --profile production up -d
```

### 環境變數設定
詳見 `.env.example` 文件，確保以下變數已設定：
- `GEMINI_API_KEY`
- `SECRET_KEY`
- `DATABASE_URL`
- `PAYMENT_API_KEY`

## 📈 4週開發里程碑

### Week 1: 基礎架構
- [x] 專案結構建立
- [x] Docker 環境設置
- [x] 資料庫設計與初始化
- [x] 基礎 API 框架

### Week 2: 核心功能開發
- [ ] 面相分析 API 實作
- [ ] 紫微斗數演算法
- [ ] 塔羅占卜邏輯
- [ ] 前端分析頁面

### Week 3: 用戶體驗優化
- [ ] 暗黑主題完善
- [ ] 動畫效果實作
- [ ] 付費系統整合
- [ ] 錯誤處理優化

### Week 4: 部署與優化
- [ ] 性能調優
- [ ] 監控系統建立
- [ ] 安全性加固
- [ ] 上線部署

## 🤝 貢獻指南

### 代碼規範
- **TypeScript**: 嚴格類型檢查
- **ESLint**: 代碼風格檢查
- **Prettier**: 代碼格式化
- **Commit**: 語義化提交訊息

### 開發流程
1. 功能開發
2. 單元測試
3. 代碼審查
4. 整合測試
5. 部署上線

## 📞 支援與反饋

如有問題或建議，請聯繫：
- **開發者**: bheadwei
- **專案倉庫**: [GitHub Repository]
- **問題回報**: [Issues Page]

---
*最後更新: 2024-09-23*