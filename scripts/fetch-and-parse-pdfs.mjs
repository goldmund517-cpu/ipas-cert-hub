/**
 * 下載並解析 iPAS 官網「公告試題」PDF 檔案
 * 1. 從 archive/official/*.md 與官網 learning-resources 頁面（含 Next.js RSC payload）擷取所有官方試題 PDF
 * 2. 下載至 archive/official/pdfs/，並以 pdf-parse 解析文字存至 archive/official/parsed/
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pdfParsePkg = require('pdf-parse');

async function extractPdfText(buffer) {
  if (typeof pdfParsePkg === 'function') {
    const data = await pdfParsePkg(buffer);
    return data.text;
  }
  if (pdfParsePkg?.PDFParse) {
    const parser = new pdfParsePkg.PDFParse({ data: buffer });
    const result = await parser.getText();
    await parser.destroy?.();
    return result.text;
  }
  throw new Error('不支援的 pdf-parse 匯出格式');
}

const OFFICIAL_MD_DIR = path.resolve(process.cwd(), 'archive', 'official');
const PDF_DIR = path.resolve(OFFICIAL_MD_DIR, 'pdfs');
const PARSED_DIR = path.resolve(OFFICIAL_MD_DIR, 'parsed');

const CERT_CODES = {
  netzero: 'NZ',
  aiap: 'AIAP',
  oia: 'OIA',
  smartprod: 'SPE',
  infosec: 'ISE',
  aiot: 'AIOT',
};

async function collectPdfUrlsForCert(certId, mdContent) {
  const urls = new Set();

  // 1. 從已存證的 Markdown 抓
  for (const m of mdContent.matchAll(/\]\((https?:\/\/[^\s)]+\.pdf)\)/gi)) {
    urls.add(m[1]);
  }

  // 2. 直接從官網 learning-resources 與 downloads 頁面的原始 HTML/RSC 抓所有 /api/proxy/uploads/.../*.pdf
  const code = CERT_CODES[certId];
  for (const route of ['learning-resources', 'downloads']) {
    try {
      const res = await fetch(`https://ipd.nat.gov.tw/ipas/certification/${code}/${route}`, {
        headers: { 'User-Agent': 'iPAS-Cert-Hub-PDF-Fetcher/1.0' },
      });
      if (!res.ok) continue;
      const html = await res.text();
      // 完整網址與相對路徑 /api/proxy/uploads/...（允許檔名含空白字元）
      for (const m of html.matchAll(/(?:https?:\/\/www\.ipas\.org\.tw)?\/api\/proxy\/uploads\/[^"'\\<>]+\.pdf/gi)) {
        const raw = m[0].startsWith('http') ? m[0] : `https://www.ipas.org.tw${m[0]}`;
        urls.add(raw);
      }
      // 也抓 certification_resource/.../*.pdf
      for (const m of html.matchAll(/certification_resource\/[a-f0-9]+\/[^"'\\<>]+\.pdf/gi)) {
        urls.add(`https://www.ipas.org.tw/api/proxy/uploads/${m[0]}`);
      }
    } catch {
      // ignore
    }
  }

  return [...urls].filter((u) => {
    try {
      const decoded = decodeURIComponent(u);
      return decoded.includes('試題') || decoded.includes('範例') || decoded.includes('題庫');
    } catch {
      return u.includes('試題');
    }
  });
}

async function main() {
  const mdFiles = (await fs.readdir(OFFICIAL_MD_DIR)).filter((f) => f.endsWith('.md'));
  const summary = [];

  for (const mdFile of mdFiles) {
    const certId = mdFile.replace(/\.md$/, '');
    const content = await fs.readFile(path.join(OFFICIAL_MD_DIR, mdFile), 'utf8');
    const uniqueUrls = await collectPdfUrlsForCert(certId, content);

    console.log(`\n[${certId}] 找到 ${uniqueUrls.length} 份官方試題 PDF`);
    await fs.mkdir(path.join(PDF_DIR, certId), { recursive: true });
    await fs.mkdir(path.join(PARSED_DIR, certId), { recursive: true });

    for (const rawUrl of uniqueUrls) {
      let decodedName;
      try {
        decodedName = path.basename(decodeURIComponent(rawUrl)).replace(/[<>:"/\\|?*]/g, '_');
      } catch {
        decodedName = path.basename(rawUrl).replace(/[<>:"/\\|?*]/g, '_');
      }
      const pdfPath = path.join(PDF_DIR, certId, decodedName);
      const txtPath = path.join(PARSED_DIR, certId, `${decodedName}.txt`);

      try {
        const fetchUrl = rawUrl.includes('%') ? rawUrl : encodeURI(rawUrl);
        const res = await fetch(fetchUrl, {
          headers: { 'User-Agent': 'iPAS-Cert-Hub-PDF-Fetcher/1.0' },
        });
        if (!res.ok) {
          console.warn(`  ⚠️ 下載失敗 HTTP ${res.status}: ${decodedName}`);
          continue;
        }
        const buf = Buffer.from(await res.arrayBuffer());
        await fs.writeFile(pdfPath, buf);

        const text = await extractPdfText(buf);
        await fs.writeFile(txtPath, `SOURCE_URL: ${rawUrl}\n\n${text}`, 'utf8');
        console.log(`  ✅ 已下載並解析: ${decodedName} (${text.length} 字元)`);
        summary.push({ certId, file: decodedName, chars: text.length, url: rawUrl });
      } catch (err) {
        console.warn(`  ❌ 處理失敗 ${decodedName}: ${err.message}`);
      }
    }
  }

  console.log(`\n總計成功解析 ${summary.length} 份官方試題 PDF！`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
