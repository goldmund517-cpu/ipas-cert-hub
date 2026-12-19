/**
 * iPAS 季度與年底新考綱自動查核腳本
 * 排程時間點：
 * 1. 每年 1/5、1/10：新年度簡章與考綱總盤點（年底公告後啟動新一年度刷題與新領域補題）
 * 2. 每季最後一天：3/31、6/30、9/30、12/31（檢查最新公告試題、成績公告與考情變化）
 * 3. 每年 11/15：下一年度新簡章與考綱預警檢查點（偵測明年新考綱公告，提醒補充模擬題）
 *
 * 執行後會比對前次 archive/crawl-manifest.json 的內容雜湊，產出 archive/quarterly-report.md。
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const MANIFEST_PATH = path.resolve(process.cwd(), 'archive', 'crawl-manifest.json');
const REPORT_PATH = path.resolve(process.cwd(), 'archive', 'quarterly-report.md');

async function readManifestSafe() {
  try {
    const raw = await fs.readFile(MANIFEST_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function main() {
  const prevManifest = await readManifestSafe();
  const prevHashes = new Map();
  if (prevManifest?.archived_pages) {
    for (const page of prevManifest.archived_pages) {
      for (const r of page.routes_fetched ?? []) {
        prevHashes.set(`${page.id}:${r.route}`, r.hash);
      }
    }
  }

  console.log('執行最新官網資料爬取與比對...');
  execFileSync('node', ['scripts/crawl-ipas.mjs'], { stdio: 'inherit' });

  const nextManifest = await readManifestSafe();
  const now = new Date();
  const month = now.getMonth() + 1;
  const isAnnualPreviewWindow = month === 11 || month === 12;

  const changes = [];
  for (const page of nextManifest?.archived_pages ?? []) {
    for (const r of page.routes_fetched ?? []) {
      const key = `${page.id}:${r.route}`;
      const oldHash = prevHashes.get(key);
      if (!oldHash) {
        changes.push(`- [新增監測] ${page.name} (${page.official_code}) / ${r.route}：${r.url}`);
      } else if (oldHash !== r.hash) {
        changes.push(
          `- [內容異動] ${page.name} (${page.official_code}) / ${r.route}（舊雜湊 \`${oldHash}\` → 新雜湊 \`${r.hash}\`）`
        );
      }
    }
  }

  const report = [
    `# iPAS 官方考情季度查核報告`,
    ``,
    `- **查核時間**：${now.toISOString()}`,
    `- **上次查核基準**：${prevManifest?.crawled_at ?? '首次建立'}`,
    `- **年度新考綱預警期（11～12 月）**：${isAnnualPreviewWindow ? '是（請特別檢查明年簡章與新考點）' : '否'}`,
    ``,
    `## 官網異動偵測結果`,
    changes.length > 0 ? changes.join('\n') : '- 本次查核各科官網頁面內容與前次基準一致，尚無新增公告。',
    ``,
    `## 後續人工／AI 驗收待辦`,
    `1. 若有「內容異動」，請開啟 \`archive/official/<id>.md\` 確認是否釋出新期別試題 PDF 或明年度新簡章。`,
    `2. 匯入官方新試題並執行 \`npm run validate-bank\` 確保去重與總數驗證通過。`,
    `3. 若官方公告下一年度新考點而尚無歷屆試題，請於對應題庫補充 \`isNextYearPreview: true\` 模擬題。`,
    `4. 更新 \`src/data/examUpdates.ts\` 比較期別與首頁日期後再發布。`,
    ``,
  ].join('\n');

  await fs.writeFile(REPORT_PATH, report, 'utf8');
  console.log(`✅ 季度查核報告已產出：${REPORT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
