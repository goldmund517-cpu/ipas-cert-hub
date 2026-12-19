import React from 'react';
import { BookOpen, ExternalLink, FileText, GitCompare, ShieldAlert } from 'lucide-react';
import { CERT_MAP } from '../data/certifications';
import { CertId } from '../types';

interface StudyGuideViewProps {
  selectedCertId: CertId;
}

export const StudyGuideView: React.FC<StudyGuideViewProps> = ({ selectedCertId }) => {
  const cert = CERT_MAP[selectedCertId];

  return (
    <div className="space-y-6">
      {/* 科目官方架構與簡章直連 */}
      <section
        className="rounded-2xl bg-white border-2 overflow-hidden shadow-sm"
        style={{ borderColor: cert.themeColor }}
      >
        <div
          className="px-6 py-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          style={{ backgroundColor: cert.themeColor }}
        >
          <div>
            <h1 className="text-xl font-extrabold">
              {cert.name}（{cert.officialCode}）— 觀念補強與官方資源
            </h1>
            <p className="text-xs text-white/85 mt-0.5">{cert.tagline}</p>
          </div>
          <a
            href={cert.portalUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold self-start sm:self-auto"
          >
            前往 iPAS 官方專區
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="p-6 space-y-6">
          {/* 級別與考科規則 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cert.levels.map((lvl) => (
              <div
                key={lvl.level}
                className={`rounded-xl p-4 border ${
                  lvl.available ? 'bg-slate-50 border-slate-200' : 'bg-slate-100/70 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-extrabold text-sm text-slate-900">{lvl.level}能力鑑定</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      lvl.available
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {lvl.available ? '官方開辦中' : '官方暫未開設'}
                  </span>
                </div>

                {lvl.available ? (
                  <>
                    <div className="text-xs text-slate-700 space-y-1">
                      <div className="font-bold text-slate-800">考科清單：</div>
                      <ul className="list-disc list-inside space-y-0.5">
                        {lvl.subjects.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-200 text-xs text-slate-600">
                      <strong>獲證標準：</strong>
                      {lvl.passingRule}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-slate-600 mt-1">{lvl.note}</p>
                )}
              </div>
            ))}
          </div>

          {/* 官方簡章、學習指引與歷屆試題原件連結 */}
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-monster-navy" />
              官方簡章、學習指引與勘誤原件（直接連回 iPAS 官網）
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {cert.officialLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 p-3.5 rounded-xl border border-slate-200 hover:border-monster-cyan hover:bg-monster-cyanSoft/30 transition-all text-xs font-semibold text-slate-800"
                >
                  <span className="line-clamp-2">{link.label}</span>
                  <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 核心觀念、公式與流程整理 */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {cert.studyHighlights.map((block, idx) => (
          <div key={idx} className="rounded-2xl bg-white p-5 border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-extrabold text-base text-monster-navy flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-monster-cyan" />
              {block.title}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {block.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span
                    className="w-5 h-5 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: cert.themeColor }}
                  >
                    {i + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* 容易混淆觀念比較 */}
      <section className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-monster-navy flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-monster-coral" />
          高頻易混淆觀念比較
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cert.confusedPairs.map((pair, idx) => (
            <div key={idx} className="rounded-xl bg-amber-50/60 border border-amber-200 p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-slate-900">
                <span className="px-2.5 py-1 rounded-lg bg-white border border-amber-300">
                  {pair.termA}
                </span>
                <span className="text-monster-coral">VS</span>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-amber-300">
                  {pair.termB}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{pair.difference}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <span>
            法規與標準版本提醒：涉及《氣候變遷因應法》、歐盟 CBAM / AI Act 或 ISO 27001 等條文之題目，本站皆以 115 年度現行規定為主；歷屆舊題則保留原始情境並補充現行差異說明。
          </span>
        </div>
      </section>
    </div>
  );
};
