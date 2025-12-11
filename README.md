# 機電消防故障回報系統

## 技術棧

- Next.js 14 (App Router)
- TypeScript
- Prisma + SQLite
- Tailwind CSS
- shadcn/ui
- ExcelJS

## 安裝與執行

### 1. 安裝相依套件

```bash
npm install
```

### 2. 初始化資料庫

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 3. 啟動開發伺服器

```bash
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000) 查看應用程式。

## 部署到 Zeabur

### 重要提醒

1. **資料庫持久化**：
   - SQLite 檔案 (`prisma/dev.db`) 需要掛載持久磁碟
   - 在 Zeabur 介面中設定 Volume 掛載到 `/prisma` 目錄

2. **圖片上傳目錄持久化**：
   - `/public/uploads` 目錄需要掛載持久磁碟
   - 在 Zeabur 介面中設定 Volume 掛載到 `/public/uploads` 目錄
   - 或改用 S3 相容物件儲存服務

3. **環境變數**：
   - 確認 `DATABASE_URL` 已正確設定
   - 如需使用外部資料庫，可改用 PostgreSQL 或 MySQL

### 部署步驟

1. 推送程式碼到 GitHub
2. 在 Zeabur 建立新專案並連結 GitHub repository
3. 設定環境變數
4. 設定 Volume 掛載點（如上所述）
5. 部署並檢查日誌

## 功能說明

- **故障回報**：新增故障單並上傳圖片
- **狀態管理**：追蹤故障處理狀態（待處理、處理中、已解決）
- **篩選功能**：依狀態和優先級篩選故障單
- **Excel 匯出**：匯出目前篩選結果為 Excel 檔案
- **統計儀表板**：顯示各狀態的故障數量統計

