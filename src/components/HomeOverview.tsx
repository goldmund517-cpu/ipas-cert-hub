import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Flame,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { MASCOT_MOODS } from '../data/avatars';
import { CERTIFICATIONS, CERT_MAP } from '../data/certifications';
import { EXAM_UPDATES, LAST_SITE_UPDATE, SITE_VERSION } from '../data/examUpdates';
import { GLOSSARY_ITEMS } from '../data/glossary';
import { ALL_QUESTIONS, getTrackStats } from '../data/questions';
import { CertId, CertLevel } from '../types';
import { NavTab } from './Layout';

interface HomeOverviewProps {
  selectedCertId: CertId;
  onSelectCert: (id: CertId) => void;
  onNavigate: (tab: NavTab, level?: CertLevel, presetMode?: string) => void;
}

export const HomeOverview: React.FC<HomeOverviewProps> = ({
  selectedCertId,
  onSelectCert,
  onNavigate,
}) => {
  const currentCert = CERT_MAP[selectedCertId];
  const availableLevels = currentCert.levels.filter((l) => l.available);
  const [summaryLevel, setSummaryLevel] = useState<CertLevel>(availableLevels[0]?.level ?? '初級');
  const [moodIdx, setMoodIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMoodIdx((prev) => (prev + 1) % MASCOT_MOODS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const currentMood = MASCOT_MOODS[moodIdx];

  // 當切換科目而該科沒有中級時，自動切換回初級
  const effectiveLevel: CertLevel = currentCert.levels.some(
    (l) => l.level === summaryLevel && l.available
  )
    ? summaryLevel
    : '初級';

  const currentUpdate = EXAM_UPDATES.find(
    (u) => u.certId === selectedCertId && u.level === effectiveLevel
  );

  const trackStats = getTrackStats(selectedCertId, effectiveLevel);

  return (
    <div className="space-y-8">
      {/* 頂部小怪獸品牌橫幅 */}
      <section className="relative overflow-hidden rounded-2xl bg-monster-navy text-white p-6 sm:p-8 shadow-xl border border-monster-cyan/30">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-monster-cyan/15 border border-monster-cyan/40 text-monster-cyan text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              {SITE_VERSION} ・ 更新日期 {LAST_SITE_UPDATE}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              小怪獸陪你一次考取 <span className="text-monster-cyan">iPAS 六大核心認證</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              整合經濟部 iPAS 官方最新簡章、學習指引與 115 年度公告試題，補足每科級別至{' '}
              <strong className="text-white">250 題實戰題庫</strong>
              ，並專為考前倒數設計「題量遞減衝刺」與「高頻專有名詞快篩卡」。
            </p>

            {/* 快速數據條 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-white/10 rounded-xl p-3 border border-white/10">
                <div className="text-xs text-slate-300">涵蓋考證</div>
                <div className="text-xl font-extrabold text-monster-cyan mt-0.5">6 大領域</div>
              </div>
              <div className="bg-white/10 rounded-xl p-3 border border-white/10">
                <div className="text-xs text-slate-300">可用題庫總數</div>
                <div className="text-xl font-extrabold text-white mt-0.5">
                  {ALL_QUESTIONS.length.toLocaleString()} 題
                </div>
              </div>
              <div className="bg-white/10 rounded-xl p-3 border border-white/10">
                <div className="text-xs text-slate-300">專有名詞卡</div>
                <div className="text-xl font-extrabold text-monster-coral mt-0.5">
                  {GLOSSARY_ITEMS.length} 詞條
                </div>
              </div>
              <div className="bg-white/10 rounded-xl p-3 border border-white/10">
                <div className="text-xs text-slate-300">排程查核週期</div>
                <div className="text-xl font-extrabold text-emerald-300 mt-0.5">每季＋11/15</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => onNavigate('practice', effectiveLevel)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-monster-cyan hover:bg-sky-300 text-monster-navy font-bold text-sm shadow-md transition-all"
              >
                立即練習「{currentCert.shortName}」({effectiveLevel})
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('practice', effectiveLevel, '1day')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-monster-coral hover:bg-orange-400 text-white font-bold text-sm shadow-md transition-all"
              >
                <Flame className="w-4 h-4" />
                考前 1 天臨陣磨槍模式
              </button>
              <button
                onClick={() => onNavigate('glossary')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition-all"
              >
                前往專有名詞區
              </button>
            </div>
          </div>

          {/* 小怪獸輪換頭像展示 */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setMoodIdx((prev) => (prev + 1) % MASCOT_MOODS.length)}
              title="點擊切換小怪獸表情"
              className="bg-white/10 hover:bg-white/15 backdrop-blur-sm rounded-2xl p-5 shadow-lg border border-monster-cyan/40 w-full max-w-xs flex flex-col items-center text-center space-y-3 transition-all cursor-pointer group"
            >
              <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden border-4 border-monster-cyan bg-monster-cream shadow-xl group-hover:scale-105 transition-transform">
                <img
                  src={currentMood.src}
                  alt="小怪獸 iPAS 認證中心"
                  className="w-full h-full object-cover scale-105"
                />
              </div>
              <div className="text-xs font-bold text-monster-cyan leading-relaxed min-h-[2.25rem]">
                {currentMood.caption}
              </div>
              <div className="flex items-center gap-1.5">
                {MASCOT_MOODS.map((m, i) => (
                  <span
                    key={m.id}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                      i === moodIdx ? 'bg-monster-cyan w-4' : 'bg-white/30'
                    }`}
                  />
                ))}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 首頁上方核心區塊：最近怎麼考／本次更新重點 */}
      <section
        className={`rounded-2xl bg-white border-2 ${currentCert.themeBorder} shadow-sm overflow-hidden`}
      >
        <div
          className="px-5 py-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ backgroundColor: currentCert.themeColor }}
        >
          <div className="flex items-center gap-2.5">
            <TrendingUp className="w-5 h-5" />
            <div>
              <h2 className="font-bold text-lg">
                最近怎麼考／本次更新重點 — {currentCert.name} ({currentCert.officialCode})
              </h2>
              <p className="text-xs text-white/85">
                依不同級別分開呈現比較基準、官方最新公告期別與複習建議
              </p>
            </div>
          </div>

          {/* 級別切換 */}
          <div className="flex items-center gap-1.5 bg-black/20 p-1 rounded-xl self-start sm:self-auto">
            {currentCert.levels.map((lvl) => (
              <button
                key={lvl.level}
                disabled={!lvl.available}
                onClick={() => setSummaryLevel(lvl.level)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  !lvl.available
                    ? 'text-white/40 cursor-not-allowed'
                    : effectiveLevel === lvl.level
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-white hover:bg-white/15'
                }`}
              >
                {lvl.level}
                {!lvl.available && ' (官方未設)'}
              </button>
            ))}
          </div>
        </div>

        {currentUpdate && (
          <div className="p-5 sm:p-6 space-y-5">
            {/* 涵蓋範圍與題庫組成 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4 text-slate-400" />
                  比較基準與最新公告期別
                </div>
                <div className="text-sm font-bold text-slate-800 mt-1.5">
                  {currentUpdate.latestOfficialSession}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  基準：{currentUpdate.comparedPeriod}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-slate-400" />
                  實際去重可作答題數（目標 250 題）
                </div>
                <div className="text-lg font-extrabold text-slate-900 mt-1">
                  {trackStats.total} 題
                </div>
                <div className="text-xs text-slate-600 mt-1 flex flex-wrap gap-2">
                  <span className="text-emerald-700 font-semibold">
                    官方原題/指引 {trackStats.officialCount} 題
                  </span>
                  <span>•</span>
                  <span className="text-indigo-700 font-semibold">
                    考情/模擬補強 {trackStats.communityCount + trackStats.simulatedCount} 題
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-amber-50/70 p-4 border border-amber-200">
                <div className="text-xs font-bold text-amber-800">小怪獸複習建議</div>
                <p className="text-xs text-amber-900 mt-1.5 leading-relaxed">
                  {currentUpdate.reviewAdvice}
                </p>
              </div>
            </div>

            {/* 主題變化、出題方式、高頻關鍵詞 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-2">📌 主題與考綱變化</h3>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {currentUpdate.topicChanges.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-2">📝 近期出題方式觀察</h3>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {currentUpdate.questionStyles.map((style, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-monster-navy mt-1.5 shrink-0" />
                      <span>{style}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-2">🔥 高頻關鍵詞</h3>
                <div className="flex flex-wrap gap-1.5">
                  {currentUpdate.hotKeywords.map((kw) => (
                    <button
                      key={kw}
                      onClick={() => onNavigate('glossary')}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${currentCert.themeBgSoft} ${currentCert.themeText} ${currentCert.themeBorder} hover:opacity-80`}
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 官網資源直連 */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">官方原件直連：</span>
                {currentCert.officialLinks.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
                  >
                    {link.label}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
              <button
                onClick={() => onNavigate('practice', effectiveLevel)}
                className="text-xs font-bold text-monster-navy hover:text-monster-cyan underline"
              >
                進入 {currentCert.shortName} ({effectiveLevel}) 題庫練習 →
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 六大考證項目卡片總覽 */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-monster-navy">六大 iPAS 考證項目總覽</h2>
          <span className="text-xs text-slate-500">點擊卡片可切換主題色並查看該科考情</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CERTIFICATIONS.map((cert) => {
            const isSelected = cert.id === selectedCertId;
            const l1Stats = getTrackStats(cert.id, '初級');
            const l2Spec = cert.levels.find((l) => l.level === '中級');
            const l2Stats = l2Spec?.available ? getTrackStats(cert.id, '中級') : null;

            return (
              <div
                key={cert.id}
                onClick={() => onSelectCert(cert.id)}
                className={`cursor-pointer rounded-2xl bg-white p-5 border-2 transition-all hover:shadow-md ${
                  isSelected ? `${cert.themeBorder} ring-2 ring-offset-1 ring-monster-cyan` : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white mb-2"
                      style={{ backgroundColor: cert.themeColor }}
                    >
                      {cert.category} ・ {cert.officialCode}
                    </span>
                    <h3 className="font-extrabold text-base text-slate-900">{cert.name}</h3>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 min-h-[2rem]">
                  {cert.tagline}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">初級題庫</span>
                    <span className="font-bold text-emerald-700">{l1Stats.total} 題可用</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">中級題庫</span>
                    {l2Spec?.available && l2Stats ? (
                      <span className="font-bold text-emerald-700">{l2Stats.total} 題可用</span>
                    ) : (
                      <span className="text-slate-400 font-medium">官方僅設初級</span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCert(cert.id);
                      onNavigate('practice', '初級');
                    }}
                    className="flex-1 py-2 rounded-xl text-xs font-bold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: cert.themeColor }}
                  >
                    練習初級
                  </button>
                  {l2Spec?.available && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCert(cert.id);
                        onNavigate('practice', '中級');
                      }}
                      className="flex-1 py-2 rounded-xl text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50"
                    >
                      練習中級
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
