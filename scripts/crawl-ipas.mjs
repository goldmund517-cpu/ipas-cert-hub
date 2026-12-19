/**
 * iPAS 官方網站資料爬蟲與存證腳本 (支援 Next.js SSR / RSC 頁面)
 * 優先爬取經濟部 iPAS 官方網站 (https://ipd.nat.gov.tw/ipas/) 各科公告、簡章、學習指引與歷屆試題連結，
 * 並轉存為含「來源網址」與「下載日期」的 Markdown 檔案至 archive/official/。
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const BASE_URL = 'https://ipd.nat.gov.tw';
const IPAS_HOME = `${BASE_URL}/ipas/`;
const ARCHIVE_DIR = path.resolve(process.cwd(), 'archive', 'official');
const MANIFEST_PATH = path.resolve(process.cwd(), 'archive', 'crawl-manifest.json');

// 已對齊 iPAS 官網之六大考科精確代碼
const TARGET_CERTS = [
  { id: 'netzero', officialCode: 'NZ', name: '淨零碳規劃管理師' },
  { id: 'aiap', officialCode: 'AIAP', name: 'AI應用規劃師' },
  { id: 'oia', officialCode: 'OIA', name: '營運智慧分析師' },
  { id: 'smartprod', officialCode: 'SPE', name: '智慧生產工程師' },
  { id: 'infosec', officialCode: 'ISE', name: '資訊安全工程師' },
  { id: 'aiot', officialCode: 'AIOT', name: 'AIoT應用工程師' },
];

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractLinks(html, baseUrl) {
  const results = [];
  const regex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const rawHref = match[1].trim();
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) continue;
    let fullUrl = rawHref;
    try {
      fullUrl = new URL(rawHref, baseUrl).href;
    } catch {
      continue;
    }
    const text = stripHtml(match[2]);
    results.push({ text, url: fullUrl });
  }
  return results;
}

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'iPAS-Cert-Hub-Crawler/1.0 (Educational Archive)',
      'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return await res.text();
}

async function main() {
  const downloadedAt = new Date().toISOString();
  await fs.mkdir(ARCHIVE_DIR, { recursive: true });

  console.log(`[1/2] 開始爬取 iPAS 六大考科官方資料 (${downloadedAt})`);

  const manifest = {
    crawled_at: downloadedAt,
    portal_url: IPAS_HOME,
    archived_pages: [],
  };

  for (const target of TARGET_CERTS) {
    const code = target.officialCode;
    const newsUrl = `${BASE_URL}/ipas/certification/${code}/news`;
    console.log(`  - 正在抓取「${target.name}」(${code})...`);

    let newsHtml = '';
    try {
      newsHtml = await fetchPage(newsUrl);
    } catch (err) {
      console.warn(`  ⚠️ 無法連線 ${newsUrl}: ${err.message}`);
      continue;
    }

    const navMatches = [...newsHtml.matchAll(new RegExp(`/ipas/certification/${code}/([a-zA-Z0-9_-]+)`, 'g'))].map(
      (m) => m[1]
    );
    const subRoutes = [...new Set(['news', ...navMatches, 'info', 'exam', 'resource', 'learning-resources'])];

    const sections = [];
    for (const route of subRoutes) {
      const targetUrl = `${BASE_URL}/ipas/certification/${code}/${route}`;
      try {
        const html = route === 'news' ? newsHtml : await fetchPage(targetUrl);
        const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
        const title = titleMatch ? stripHtml(titleMatch[1]) : route;
        const pageLinks = extractLinks(html, targetUrl);
        const pdfMatches = [...html.matchAll(/https?:\/\/[^\s"'<>\\]+\.pdf/gi)].map((m) => ({
          text: path.basename(m[0]),
          url: m[0],
        }));
        const downloadLinks = [
          ...pageLinks.filter(
            (l) =>
              l.url.toLowerCase().includes('.pdf') ||
              l.url.toLowerCase().includes('download') ||
              l.text.includes('簡章') ||
              l.text.includes('試題') ||
              l.text.includes('指引') ||
              l.text.includes('公告') ||
              l.text.includes('題庫')
          ),
          ...pdfMatches,
        ];
        const uniqueDownloads = [...new Map(downloadLinks.map((d) => [d.url, d])).values()];
        const textPreview = stripHtml(html).slice(0, 3500);
        const hash = crypto.createHash('sha256').update(textPreview).digest('hex').slice(0, 12);

        sections.push({
          route,
          url: targetUrl,
          title,
          hash,
          downloadLinks: uniqueDownloads.slice(0, 40),
          textPreview,
        });
      } catch {
        // route not present
      }
    }

    const mdLines = [
      `---`,
      `id: ${target.id}`,
      `official_code: ${code}`,
      `name: ${target.name}`,
      `portal_url: ${newsUrl}`,
      `downloaded_at: ${downloadedAt}`,
      `---`,
      ``,
      `# ${target.name}（官方代碼：${code}）官方資料存證`,
      ``,
      `- **來源網站**：${newsUrl}`,
      `- **下載日期**：${downloadedAt}`,
      ``,
    ];

    for (const sec of sections) {
      mdLines.push(`## 分頁：${sec.route}（${sec.title}）`);
      mdLines.push(`- 頁面網址：${sec.url}`);
      mdLines.push(`- 內容雜湊：\`${sec.hash}\``);
      mdLines.push('');
      if (sec.downloadLinks.length > 0) {
        mdLines.push(`### 相關簡章 / 指引 / 試題連結`);
        for (const dl of sec.downloadLinks) {
          mdLines.push(`- [${dl.text || '下載連結'}](${dl.url})`);
        }
        mdLines.push('');
      }
      mdLines.push(`### 頁面文字摘要`);
      mdLines.push('```text');
      mdLines.push(sec.textPreview);
      mdLines.push('```');
      mdLines.push('');
    }

    const outPath = path.join(ARCHIVE_DIR, `${target.id}.md`);
    await fs.writeFile(outPath, mdLines.join('\n'), 'utf8');
    manifest.archived_pages.push({
      id: target.id,
      official_code: code,
      name: target.name,
      file: `archive/official/${target.id}.md`,
      routes_fetched: sections.map((s) => ({ route: s.route, url: s.url, hash: s.hash })),
    });
  }

  await fs.mkdir(path.dirname(MANIFEST_PATH), { recursive: true });
  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`[2/2] 完成！已儲存 ${manifest.archived_pages.length} 科官方存證至 archive/official/`);
}

main().catch((err) => {
  console.error('爬蟲執行失敗:', err);
  process.exit(1);
});
