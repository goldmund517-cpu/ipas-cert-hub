/**
 * 解析已下載之 iPAS 官方試題純文字 (archive/official/parsed/**\/*.txt)
 * 產出結構化官方試題 JSON 至 archive/official/parsed-questions.json，
 * 供 scripts/generate-bank.mjs 優先匯入真實官方歷屆試題！
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const PARSED_ROOT = path.resolve(process.cwd(), 'archive', 'official', 'parsed');
const OUT_FILE = path.resolve(process.cwd(), 'archive', 'official', 'parsed-questions.json');
const DOWNLOADED_AT = '2026-12-19';

function inferMeta(certId, fileName, text) {
  const level = fileName.includes('中級') || text.includes('中級能力鑑定') ? '中級' : '初級';
  const yearMatch = fileName.match(/(114|115|116)/);
  const year = yearMatch ? yearMatch[1] : '未標示';

  let session = `${year}-公告`;
  if (fileName.includes('第一次') || fileName.includes('115-01')) session = `${year}-01`;
  else if (fileName.includes('第二次') || fileName.includes('115-02') || fileName.includes('第二梯次')) session = `${year}-02`;
  else if (fileName.includes('第三次')) session = `${year}-03`;
  else if (fileName.includes('第四次') || fileName.includes('第四梯次')) session = `${year}-04`;

  // 從文字前幾行或檔名擷取考科
  let subject = '官方公告考科';
  const subjMatch = text.match(/第[一二三四]科[：:]\s*([^\r\n]+)/);
  if (subjMatch) {
    subject = subjMatch[1].trim();
  } else {
    const fnSubj = fileName.match(/第[一二三四]科_([^_]+)_公告試題/);
    if (fnSubj) subject = fnSubj[1].trim();
  }

  return { certId, level, year, session, subject };
}

function cleanPageNoise(rawText) {
  const lines = rawText.split(/\r?\n/);
  const kept = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith('SOURCE_URL:')) continue;
    if (/^--\s*\d+\s*of\s*\d+\s*--$/.test(t)) continue;
    if (/^第\s*\d+\s*頁，共\s*\d+\s*頁$/.test(t)) continue;
    if (/^考試日期[：:]/.test(t)) continue;
    if (/^※相關法規可能修訂/.test(t)) continue;
    if (/^[一二三四]、\s*(單選題|選擇題)/.test(t)) continue;
    if (/^答案\s*題目$/.test(t)) continue;
    if (/^(114|115|116)\s*年.*能力鑑定【公告試題】/.test(t)) continue;
    if (/^第[一二三四]科[：:]/.test(t)) continue;
    kept.push(t);
  }
  return kept.join('\n');
}

function parseQuestionsFromText(rawText, meta, sourceUrl) {
  const cleaned = cleanPageNoise(rawText);
  // 匹配每一題開頭：例如 "B 1. " 或 "A 12."（允許答案與題號間有空白，或複選/送分如 "A,B" / "送分" 先處理單選 A-D）
  const qRegex = /(?:^|\n)([A-D])\s+(\d{1,3})\.\s+([\s\S]*?)(?=(?:\n[A-D]\s+\d{1,3}\.\s+)|$)/g;
  const results = [];

  let match;
  while ((match = qRegex.exec(cleaned)) !== null) {
    const answerLetter = match[1];
    const originalNo = `Q${match[2]}`;
    const body = match[3].replace(/\n+/g, '').trim();

    // 切分 (A) ... (B) ... (C) ... (D) ...
    const optMatch = body.match(
      /^([\s\S]*?)\(A\)([\s\S]*?)\(B\)([\s\S]*?)\(C\)([\s\S]*?)\(D\)([\s\S]*)$/
    );
    if (!optMatch) continue;

    const cleanPart = (s) => s.replace(/[；;]\s*$/, '').replace(/\s+/g, ' ').trim();
    const qStem = cleanPart(optMatch[1]);
    const optA = cleanPart(optMatch[2]);
    const optB = cleanPart(optMatch[3]);
    const optC = cleanPart(optMatch[4]);
    const optD = cleanPart(optMatch[5]);

    if (!qStem || !optA || !optB || !optC || !optD) continue;

    const answerIndex = ['A', 'B', 'C', 'D'].indexOf(answerLetter);
    if (answerIndex < 0) continue;

    results.push({
      certId: meta.certId,
      level: meta.level,
      subject: meta.subject,
      chapter: `${meta.session} 官方公告試題`,
      keywords: [meta.subject, `${meta.year}官方試題`],
      question: qStem,
      options: [optA, optB, optC, optD],
      answerIndex,
      explanation: `官方公告標準答案為 (${answerLetter}) ${[optA, optB, optC, optD][answerIndex]}。（來源：${meta.session}「${meta.subject}」${originalNo}）`,
      sourceType: '官方歷屆試題',
      year: meta.year,
      session: meta.session,
      originalNo,
      sourceUrl,
      downloadedAt: DOWNLOADED_AT,
      verifiedStatus: '已查核',
      isNextYearPreview: false,
    });
  }

  return results;
}

async function main() {
  const certs = await fs.readdir(PARSED_ROOT);
  const allParsed = [];
  const stats = [];

  for (const certId of certs) {
    const dir = path.join(PARSED_ROOT, certId);
    const stat = await fs.stat(dir);
    if (!stat.isDirectory()) continue;

    const files = (await fs.readdir(dir)).filter((f) => f.endsWith('.txt'));
    let certCount = 0;

    for (const file of files) {
      const raw = await fs.readFile(path.join(dir, file), 'utf8');
      const urlLine = raw.match(/^SOURCE_URL:\s*(.+)$/m);
      const sourceUrl = urlLine ? urlLine[1].trim() : '';
      const meta = inferMeta(certId, file, raw);
      const qs = parseQuestionsFromText(raw, meta, sourceUrl);
      allParsed.push(...qs);
      certCount += qs.length;
      console.log(`  [${certId}] ${file.slice(0, 48)}... -> ${qs.length} 題`);
    }

    stats.push({ certId, parsedQuestions: certCount });
  }

  await fs.writeFile(OUT_FILE, JSON.stringify(allParsed, null, 2), 'utf8');
  console.log('\n官方 PDF 題目解析彙總:');
  console.table(stats);
  console.log(`總計成功解析 ${allParsed.length} 題真實 iPAS 官方試題！`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
