# =========================
# ---------- Frontend ----------
# =========================
FROM node:18 AS frontend-builder

# 設定工作目錄
WORKDIR /app/frontend

# 先複製 package.json / package-lock.json
# ⚠️ 這樣能利用 Docker cache，加快 build 速度
COPY frontend/package*.json ./

# 安裝依賴
# --legacy-peer-deps 用於避免舊專案 peerDependencies 衝突
RUN npm install --legacy-peer-deps \
    && npm install ajv@^6 ajv-keywords@^3 --legacy-peer-deps

# 複製專案原始碼 (frontend 目錄底下的所有檔案)
COPY frontend/ ./

# 建置 React 靜態檔案 (產出到 build/)
RUN npm run build


# =========================
# ---------- Backend ----------
# =========================
FROM python:3.10-slim

# 設定工作目錄
WORKDIR /app/backend

# 安裝系統套件 (避免某些 Python 套件編譯失敗)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# 複製後端需求
COPY requirements.txt ./

# 安裝 Python 依賴
RUN pip install --no-cache-dir -r requirements.txt

# 複製後端程式碼
COPY backend/ ./

# 建立目錄存放前端編譯產物
RUN mkdir -p static templates

# 從前端 builder 複製 React build 結果
COPY --from=frontend-builder /app/frontend/build/static/ ./static/
COPY --from=frontend-builder /app/frontend/build/index.html ./templates/index.html

# 開放 Django port
EXPOSE 8000

# 啟動 Django (僅測試用，不建議 production 用 runserver)
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]


