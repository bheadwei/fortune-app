FROM node:18-alpine

# 設置工作目錄
WORKDIR /app

# 創建非 root 用戶 (提前創建)
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 && \
    chown -R nextjs:nodejs /app

# 切換到非 root 用戶
USER nextjs

# 複製 package 文件
COPY --chown=nextjs:nodejs package*.json ./

# 安裝依賴
RUN npm install

# 複製源代碼
COPY --chown=nextjs:nodejs . .

# 暴露端口
EXPOSE 3000

# 開發模式啟動
CMD ["npm", "start"]