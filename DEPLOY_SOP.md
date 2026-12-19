# Antigravity × GitHub Pages 部署合作圖卡 SOP（雙路線對照版）

> **做成圖卡時，建議直接左右分成「路線 A（省事一鍵流）」vs.「路線 B（高資安手動流）」兩欄對照，一眼就能看懂差異！**

---

## 路線 A：本機授權給 `gh`（省事一鍵流・推薦）

### 【只需做 1 次的前置設定】
1. PowerShell 執行 `winget install GitHub.cli`
2. 重開 PowerShell 執行 `gh auth login`（用瀏覽器完成授權）

### 【以後每次新專案要做的事】
- ✅ **您只要做 1 件事**：對 Antigravity 說「幫我建一個叫 `xxx` 的 GitHub 倉庫並部署」，跳出確認視窗時按 **`2`** 放行。
- 🚫 **您以後再也不用做**：不用開 PowerShell、不用自己上 GitHub 建倉庫、不用貼網址、不用手動開 GitHub Pages 設定。

---

## 路線 B：擔心資安，不想讓電腦存授權（高資安手動流）

### 【前置設定】
- 不需安裝 `gh`，本機不保留 GitHub CLI 登入授權。

### 【以後每次新專案（或每次更新）您自己必須手動做的事】
1. **手動建倉庫**：自己打開瀏覽器登入 GitHub，按右上角 `+` 建立空白 Repository（不勾 README）。
2. **手動貼網址**：把倉庫 `.git` 網址複製貼給 Antigravity。
3. **每次手動驗證推送**：每次 `git push` 上傳時，跳出登入框都要自己手動登入驗證（或由您自己在視窗輸入一次性 Token，甚至自己打開電腦手動 `git push`）。
4. **手動開 Pages 開關**：每個新倉庫都要自己進 GitHub 網頁的 **Settings → Pages → Source** 手動切換成 **`GitHub Actions`**。

---

## 一句話總結（圖卡底部標語）
- **想要「一句話就上線」** → 選 **路線 A**（先登入一次 `gh`，以後全交給 Antigravity）。
- **想要「帳密權限完全不交給電腦」** → 選 **路線 B**（每次自己上 GitHub 建倉庫、自己驗證推送、自己開 Pages）。
