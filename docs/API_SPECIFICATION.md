# Fortune App API 規格文檔

## 📋 API 概覽

**Base URL**: `http://localhost:8000`
**API Version**: v1
**Content-Type**: `application/json`

## 🔐 認證方式

使用 JWT (JSON Web Token) 進行身份驗證：
```
Authorization: Bearer <access_token>
```

## 📚 API 端點詳細說明

### 🔑 認證相關 API

#### POST /api/auth/register
用戶註冊

**請求體**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**回應**:
```json
{
  "id": 1,
  "email": "user@example.com",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**錯誤回應**:
- `400`: 電子郵件已經註冊
- `422`: 驗證錯誤 (密碼長度不足等)

---

#### POST /api/auth/login
用戶登入

**請求體**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**回應**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 604800,
  "user_id": 1
}
```

**錯誤回應**:
- `401`: 帳號或密碼錯誤

---

#### GET /api/auth/me
取得當前用戶資訊

**Headers**: `Authorization: Bearer <token>`

**回應**:
```json
{
  "id": 1,
  "email": "user@example.com",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**錯誤回應**:
- `401`: Token 驗證失敗

---

### 🔮 分析相關 API

#### POST /api/analysis/face-analysis
面相分析

**Headers**:
- `Content-Type: multipart/form-data`
- `Authorization: Bearer <token>` (可選)

**請求體** (Form Data):
- `image`: File (上傳的面相照片)
- `birth_date`: String (出生日期，格式: YYYY-MM-DD)
- `user_id`: Integer (用戶ID，可選)

**回應**:
```json
{
  "analysis_id": 123,
  "type": "face_analysis",
  "status": "completed",
  "result": {
    "preview": "您具有領導特質，面相顯示...",
    "personality": {
      "leadership": 85,
      "creativity": 70,
      "communication": 90
    },
    "fortune": {
      "career": "事業運勢看好，適合創業...",
      "wealth": "財運穩定，投資需謹慎...",
      "relationship": "感情運勢平穩..."
    }
  },
  "requires_payment": true,
  "message": "面相分析完成！付費後可查看詳細報告。"
}
```

**錯誤回應**:
- `400`: 檔案格式不支援
- `413`: 檔案過大
- `500`: 分析失敗

---

#### POST /api/analysis/ziwei-analysis
紫微斗數分析

**Headers**:
- `Content-Type: application/json`
- `Authorization: Bearer <token>` (可選)

**請求體**:
```json
{
  "birth_year": 1990,
  "birth_month": 5,
  "birth_day": 15,
  "birth_hour": 14,
  "gender": "male"
}
```

**回應**:
```json
{
  "analysis_id": 124,
  "type": "ziwei_analysis",
  "status": "completed",
  "result": {
    "preview": "紫微斗數分析顯示您的命宮...",
    "main_palace": {
      "name": "命宮",
      "stars": ["紫微", "天府"],
      "fortune": "主星紫微代表..."
    },
    "twelve_palaces": {
      "career": "事業宮有天機星...",
      "wealth": "財帛宮有太陰星...",
      "relationship": "夫妻宮有天同星..."
    },
    "yearly_fortune": {
      "2024": "今年流年運勢..."
    }
  },
  "requires_payment": true,
  "message": "紫微斗數分析完成！付費後可查看詳細報告。"
}
```

**錯誤回應**:
- `422`: 生辰資料格式錯誤
- `500`: 分析失敗

---

#### POST /api/analysis/tarot-reading
塔羅占卜

**Headers**:
- `Content-Type: application/json`
- `Authorization: Bearer <token>` (可選)

**請求體**:
```json
{
  "question": "我的事業發展如何？",
  "card_count": 3
}
```

**回應**:
```json
{
  "analysis_id": 125,
  "type": "tarot_reading",
  "status": "completed",
  "result": {
    "preview": "塔羅牌為您揭示...",
    "cards": [
      {
        "position": "過去",
        "card_name": "聖杯三",
        "meaning": "友誼與合作",
        "interpretation": "過去您得到了..."
      },
      {
        "position": "現在",
        "card_name": "權杖王后",
        "meaning": "熱情與自信",
        "interpretation": "現在您需要..."
      },
      {
        "position": "未來",
        "card_name": "星星",
        "meaning": "希望與指引",
        "interpretation": "未來將會..."
      }
    ],
    "overall_guidance": "整體而言，塔羅牌建議您..."
  },
  "requires_payment": true,
  "message": "塔羅占卜完成！付費後可查看詳細解讀。"
}
```

**錯誤回應**:
- `422`: 問題格式錯誤或抽牌數量無效
- `500`: 占卜失敗

---

#### GET /api/analysis/result/{analysis_id}
查詢分析結果

**Headers**: `Authorization: Bearer <token>` (可選)

**回應 (未付費)**:
```json
{
  "analysis_id": 123,
  "type": "face_analysis",
  "status": "requires_payment",
  "preview": "您具有領導特質，面相顯示...",
  "requires_payment": true,
  "message": "請完成付費以查看完整分析結果"
}
```

**回應 (已付費)**:
```json
{
  "analysis_id": 123,
  "type": "face_analysis",
  "status": "completed",
  "result": {
    // 完整的分析結果
  },
  "requires_payment": false,
  "created_at": "2024-01-01T00:00:00Z"
}
```

**錯誤回應**:
- `404`: 分析記錄不存在

---

### 💰 付費相關 API

#### POST /api/payments/initiate
發起付費流程

**Headers**: `Authorization: Bearer <token>`

**請求體**:
```json
{
  "analysis_id": 123,
  "amount": 9.99,
  "payment_method": "credit_card",
  "return_url": "http://localhost:3000/payment/success",
  "cancel_url": "http://localhost:3000/payment/cancel"
}
```

**回應**:
```json
{
  "payment_id": 456,
  "transaction_id": "txn_abc123",
  "payment_url": "https://payment.gateway.com/pay/xyz",
  "amount": 9.99,
  "status": "pending",
  "message": "付費連結已生成，請完成付費"
}
```

**錯誤回應**:
- `404`: 分析記錄不存在
- `400`: 該分析已經付費
- `500`: 付費發起失敗

---

#### POST /api/payments/callback
付費回調處理 (第三方支付系統回調)

**請求體**:
```json
{
  "transaction_id": "txn_abc123",
  "status": "success",
  "amount": 9.99
}
```

**回應**:
```json
{
  "status": "success",
  "message": "付費成功"
}
```

**可能的狀態**:
- `success`: 付費成功
- `failed`: 付費失敗
- `cancelled`: 付費取消

---

#### GET /api/payments/status/{payment_id}
查詢付費狀態

**Headers**: `Authorization: Bearer <token>`

**回應**:
```json
{
  "payment_id": 456,
  "transaction_id": "txn_abc123",
  "status": "completed",
  "amount": 9.99,
  "created_at": "2024-01-01T00:00:00Z",
  "analysis_id": 123
}
```

**付費狀態說明**:
- `pending`: 等待付費
- `completed`: 付費完成
- `failed`: 付費失敗
- `cancelled`: 付費取消
- `refunded`: 已退款

---

#### GET /api/payments/history
查詢付費歷史

**Headers**: `Authorization: Bearer <token>`

**查詢參數**:
- `limit`: Integer (預設 20，最大 100)
- `offset`: Integer (預設 0)

**回應**:
```json
{
  "payments": [
    {
      "payment_id": 456,
      "analysis_id": 123,
      "amount": 9.99,
      "status": "completed",
      "payment_method": "credit_card",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 5
}
```

---

### 🏥 系統監控 API

#### GET /health
系統健康檢查

**回應**:
```json
{
  "status": "healthy",
  "timestamp": 1704067200,
  "services": {
    "database": "healthy",
    "api": "healthy"
  },
  "version": "1.0.0"
}
```

**可能狀態**:
- `healthy`: 系統正常
- `degraded`: 部分服務異常
- `unhealthy`: 系統異常

---

#### GET /ping
簡單連通性測試

**回應**:
```json
{
  "message": "pong",
  "timestamp": 1704067200
}
```

---

## 📊 錯誤回應格式

所有錯誤回應都遵循統一格式：

```json
{
  "error": true,
  "message": "錯誤描述",
  "timestamp": 1704067200,
  "details": {
    // 詳細錯誤資訊 (可選)
  }
}
```

### 常見 HTTP 狀態碼

- `200 OK`: 請求成功
- `201 Created`: 資源創建成功
- `400 Bad Request`: 請求格式錯誤
- `401 Unauthorized`: 身份驗證失敗
- `403 Forbidden`: 權限不足
- `404 Not Found`: 資源不存在
- `413 Payload Too Large`: 請求體過大
- `422 Unprocessable Entity`: 驗證錯誤
- `429 Too Many Requests`: 請求過於頻繁
- `500 Internal Server Error`: 服務器內部錯誤

---

## 🔐 安全注意事項

### 請求限制
- **檔案上傳**: 最大 10MB
- **API 頻率**: 每用戶每日最多 10 次分析
- **Token 有效期**: 7 天

### 資料保護
- 所有敏感資料傳輸使用 HTTPS
- 用戶密碼使用 bcrypt 雜湊加密
- 上傳的照片在分析完成後立即刪除

### CORS 政策
開發環境允許的來源：
- `http://localhost:3000`
- `http://localhost:80`

---

## 🧪 測試範例

### 使用 curl 測試

```bash
# 用戶註冊
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'

# 用戶登入
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'

# 面相分析
curl -X POST http://localhost:8000/api/analysis/face-analysis \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "image=@/path/to/image.jpg" \
  -F "birth_date=1990-05-15"

# 系統健康檢查
curl http://localhost:8000/health
```

---

*文檔版本: 1.0.0*
*最後更新: 2024-09-23*