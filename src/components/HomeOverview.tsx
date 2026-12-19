import React, { useEffect, useState } from 'react';
import { ArrowRight, Flame, Sparkles } from 'lucide-react';
import { MASCOT_MOODS } from '../data/avatars';
import { CERTIFICATIONS, CERT_MAP } from '../data/certifications';
import { LAST_SITE_UPDATE, SITE_VERSION } from '../data/examUpdates';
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
  const [moodIdx, setMoodIdx] = useState(() => Math.floor(Math.random() * MASCOT_MOODS.length));

  useEffect(() => {
    const timer = setInterval(() => {
      setMoodIdx((prev) => {
        if (MASCOT_MOODS.length <= 1) return 0;
        let next = Math.floor(Math.random() * MASCOT_MOODS.length);
        while (next === prev) {
          next = Math.floor(Math.random() * MASCOT_MOODS.length);
        }
        return next;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const currentMood = MASCOT_MOODS[moodIdx];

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
                <div className="text-xl font-extrabold text-emerald-300 mt-0.5">1月＋每季＋11月</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => onNavigate('practice', '初級')}
                style={{ backgroundColor: currentCert.themeColor }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl hover:opacity-90 text-white font-bold text-sm shadow-md transition-all"
              >
                進入「{currentCert.shortName}」題庫練習
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('practice', '初級', '1day')}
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

          {/* 小怪獸隨機輪換頭像展示 */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 shadow-lg border border-monster-cyan/40 w-full max-w-xs flex flex-col items-center text-center space-y-4">
              <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden border-4 border-monster-cyan bg-monster-cream shadow-xl">
                <img
                  src={currentMood.src}
                  alt="小怪獸 iPAS 認證中心"
                  className="w-full h-full object-cover scale-105"
                />
              </div>
              <div className="text-sm sm:text-base font-bold text-white leading-relaxed min-h-[3rem] flex items-center justify-center">
                {currentMood.caption}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 六大考證項目卡片總覽（緊接在主橫幅下方） */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold text-monster-navy">六大 iPAS 考證項目總覽</h2>
          <span className="text-xs text-slate-500">
            點擊任一考科即可直接進入該科的「最近怎麼考摘要＋題庫練習」頁面
          </span>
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
                onClick={() => {
                  onSelectCert(cert.id);
                  onNavigate('practice', '初級');
                }}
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
                    <span className="font-bold text-emerald-700">
                      {l1Stats.total} 題（官方 {l1Stats.officialCount}）
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">中級題庫</span>
                    {l2Spec?.available && l2Stats ? (
                      <span className="font-bold text-emerald-700">
                        {l2Stats.total} 題（官方 {l2Stats.officialCount}）
                      </span>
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
