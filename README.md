# 小怪獸 iPAS 認證中心

> 開發：**Vince Yang**  
> 涵蓋六大經濟部 iPAS 能力鑑定項目，整合官方簡章指引、2,500 題去重題庫、考前倒數四階段衝刺與專有名詞翻卡記憶系統。

## 收錄考證項目（對齊 iPAS 官網）

1. **淨零碳規劃管理師 (`NZ`)**：初級、中級
2. **AI 應用規劃師 (`AIAP`)**：初級、中級
3. **營運智慧分析師 (`OIA`)**：僅初級（官方目前未開設中級）
4. **智慧生產工程師 (`SPE`)**：初級、中級
5. **資訊安全工程師 (`ISE`)**：初級、中級
6. **AIoT 應用工程師 (`AIOT`)**：僅初級（官方整併後僅設初級）

## 常用指令

```bash
# 安裝相依套件
npm install

# 本機啟動開發預覽
npm run dev

# 執行官方資料爬蟲與存證 (archive/official/*.md)
npm run crawl

# 執行季度／11月15日年度考綱異動比對
npm run quarterly-check

# 驗證題庫去重與 250 題門檻
npm run validate-bank

# 建置靜態網站 (輸出至 dist/)
npm run build
```

## GitHub Pages 部署方式

1. 將專案推送至 GitHub Repository 的 `main` 分支。
2. 於 GitHub Repository 的 **Settings → Pages → Build and deployment**，將 Source 設為 **GitHub Actions**。
3. `.github/workflows/deploy-pages.yml` 會自動執行題庫驗證、建置並部署至 GitHub Pages。
4. `.github/workflows/quarterly-check.yml` 會於每年 `3/31`、`6/30`、`9/30`、`12/31` 及 `11/15`（年度新簡章預警）自動查核官網異動並產出 `archive/quarterly-report.md`。
