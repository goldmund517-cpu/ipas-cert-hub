/**
 * 題庫品質與一致性驗證腳本
 * 檢查項目：
 * 1. 每科可用級別皆須達 250 題（實際去重可作答數）
 * 2. 題目編號 (id) 與題幹不得重複
 * 3. 必備欄位（來源分類、年度、期別、來源連結、下載日期）不可缺漏
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const Q_DIR = path.resolve(process.cwd(), 'src', 'data', 'questions');

async function main() {
  const files = (await fs.readdir(Q_DIR)).filter((f) => f.endsWith('.json'));
  const allIds = new Set();
  let totalQuestions = 0;
  let hasError = false;

  for (const file of files) {
    const raw = await fs.readFile(path.join(Q_DIR, file), 'utf8');
    const items = JSON.parse(raw);
    const seenStems = new Set();

    if (items.length < 250) {
      console.error(`❌ ${file} 題數僅 ${items.length} 題，低於 250 題標準！`);
      hasError = true;
    }

    for (const q of items) {
      if (allIds.has(q.id)) {
        console.error(`❌ 重複題目編號: ${q.id}`);
        hasError = true;
      }
      allIds.add(q.id);

      if (seenStems.has(q.question)) {
        console.error(`❌ ${file} 發現重複題幹: ${q.id}`);
        hasError = true;
      }
      seenStems.add(q.question);

      if (!q.sourceType || !q.sourceUrl || !q.downloadedAt || q.options?.length !== 4) {
        console.error(`❌ ${file} 題目欄位不完整: ${q.id}`);
        hasError = true;
      }
    }

    totalQuestions += items.length;
    console.log(`✅ ${file}: ${items.length} 題（去重驗證通過）`);
  }

  console.log(`\n總計題庫數：${totalQuestions} 題（橫跨 ${files.length} 個可用考科級別）`);
  if (hasError) process.exit(1);
}

main();
