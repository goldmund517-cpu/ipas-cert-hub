import React from 'react';
import { CalendarCheck2, CheckCircle2, Database, ExternalLink, FileCheck, ShieldCheck } from 'lucide-react';
import crawlManifest from '../../archive/crawl-manifest.json';
import { CERTIFICATIONS, CERT_MAP } from '../data/certifications';
import { ALL_QUESTIONS, getTrackStats } from '../data/questions';
import { CertId } from '../types';

interface SourcesReliabilityViewProps {
  selectedCertId: CertId;
}

export const SourcesReliabilityView: React.FC<SourcesReliabilityViewProps> = ({ selectedCertId }) => {
  const crawledDate = crawlManifest.crawled_at.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* 頂部可靠度聲明 */}
      <section className="rounded-2xl bg-monster-navy text-white p-6 shadow-md border border-monster-cyan/30 space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-monster-cyan">
          <ShieldCheck className="w-4 h-4" />
          題庫來源透明化與爬蟲存證紀錄
        </div>
        <h1 className="text-2xl font-extrabold">資料來源、爬蟲存證與更新排程</h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
          本站所有考科資訊皆優先爬取經濟部 iPAS 官方網站（<code className="text-monster-cyan">ipd.nat.gov.tw/ipas</code>），並保留每次抓取之原始網址、下載日期與內容雜湊值；題庫則嚴格區分「官方原題／指引」與「模擬補強題」，不混標、不虛報題數。
        </p>
      </section>

      {/* 各科題庫來源統計表 */}
      <section className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-monster-navy flex items-center gap-2">
            <Database className="w-5 h-5 text-monster-cyan" />
            六大考科題庫組成與驗證統計（總計 {ALL_QUESTIONS.length.toLocaleString()} 題）
          </h2>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            全部通過去重與 250 題門檻驗證
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 text-slate-600">
                <th className="py-2.5 px-3">認證項目</th>
                <th className="py-2.5 px-3">級別</th>
                <th className="py-2.5 px-3 text-right">官方原題／指引</th>
                <th className="py-2.5 px-3 text-right">民間考情改寫</th>
                <th className="py-2.5 px-3 text-right">AI 依考綱模擬</th>
                <th className="py-2.5 px-3 text-right">實際可作答總數</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {CERTIFICATIONS.flatMap((cert) =>
                cert.levels
                  .filter((l) => l.available)
                  .map((lvl) => {
                    const stats = getTrackStats(cert.id, lvl.level);
                    const isSelected = cert.id === selectedCertId;
                    return (
                      <tr
                        key={`${cert.id}-${lvl.level}`}
                        style={
                          isSelected
                            ? {
                                outline: `2px solid ${cert.themeColor}`,
                                outlineOffset: '-2px',
                              }
                            : undefined
                        }
                        className={
                          isSelected ? `${cert.themeBgSoft} font-medium` : 'hover:bg-slate-50'
                        }
                      >
                        <td className="py-2.5 px-3 font-bold text-slate-900">
                          <div className="flex items-center gap-2">
                            <span>
                              {cert.name} ({cert.officialCode})
                            </span>
                            {isSelected && (
                              <span
                                className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                                style={{ backgroundColor: cert.themeColor }}
                              >
                                目前考科
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-semibold">
                            {lvl.level}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-emerald-700">
                          {stats.officialCount}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-sky-700">
                          {stats.communityCount}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-indigo-700">
                          {stats.simulatedCount}
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-slate-900">
                          {stats.total} 題
                        </td>
                      </tr>
                    );
                  })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 官方爬蟲存證清單 (來自 archive/crawl-manifest.json) */}
      <section className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-monster-navy flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-emerald-600" />
            iPAS 官方網頁爬蟲存證紀錄
          </h2>
          <span className="text-xs text-slate-500">
            最近一次官方爬取時間：<strong>{crawledDate}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {crawlManifest.archived_pages.map((page) => {
            const isSelected = page.id === selectedCertId;
            const cert = CERT_MAP[page.id as CertId];
            return (
              <div
                key={page.id}
                style={isSelected && cert ? { borderColor: cert.themeColor } : undefined}
                className={`rounded-xl p-4 space-y-2 transition-all ${
                  isSelected && cert
                    ? `${cert.themeBgSoft} border-2 shadow-sm`
                    : 'bg-slate-50 border border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900">
                      {page.name}（{page.official_code}）
                    </span>
                    {isSelected && cert && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                        style={{ backgroundColor: cert.themeColor }}
                      >
                        目前考科
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">{page.file}</span>
                </div>
              <div className="space-y-1.5">
                {page.routes_fetched.map((r) => (
                  <div
                    key={r.url}
                    className="flex items-center justify-between gap-2 text-xs bg-white px-2.5 py-1.5 rounded-lg border border-slate-200"
                  >
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-monster-navy font-semibold hover:underline truncate"
                    >
                      /{r.route}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <span className="font-mono text-[11px] text-slate-500 shrink-0">
                      Hash: {r.hash}
                    </span>
                  </div>
                ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 年度與季度自動查核排程 */}
      <section className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 shadow-sm space-y-3">
        <h2 className="text-lg font-extrabold text-monster-navy flex items-center gap-2">
          <CalendarCheck2 className="w-5 h-5 text-monster-coral" />
          自動化官網查核與更新排程
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm text-slate-700">
          <div className="rounded-xl bg-amber-50/70 p-4 border border-amber-200 space-y-1">
            <div className="font-extrabold text-amber-900">每年 1/5、1/10（新年度總盤點）</div>
            <p className="text-xs text-amber-800 leading-relaxed">
              配合 iPAS 慣例於年底公告次年度簡章，1 月初自動總盤點新年度考綱與新增領域，啟動新一年度刷題。
            </p>
          </div>
          <div className="rounded-xl bg-sky-50/70 p-4 border border-sky-200 space-y-1">
            <div className="font-extrabold text-sky-900">每季末 3/31、6/30、9/30、12/31</div>
            <p className="text-xs text-sky-800 leading-relaxed">
              定期比對官網最新公告試題與考情變化，更新各科「最近怎麼考」摘要與對應模擬題。
            </p>
          </div>
          <div className="rounded-xl bg-rose-50/70 p-4 border border-rose-200 space-y-1">
            <div className="font-extrabold text-rose-900">每年 11/15（下年度新考綱預警）</div>
            <p className="text-xs text-rose-800 leading-relaxed">
              提前偵測官方是否釋出明年度新簡章或指引勘誤，若今年題庫尚未涵蓋即標記為「明年新考綱預警題」。
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>未實際匯入新資料前，本站不會僅修改更新日期，確保學員看到的版本與實際題庫一致。</span>
        </div>
      </section>
    </div>
  );
};
