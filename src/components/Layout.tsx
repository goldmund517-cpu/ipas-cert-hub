import React from 'react';
import { BookOpen, BrainCircuit, Compass, Database, FileCheck2, ShieldCheck, Sparkles } from 'lucide-react';
import { CERTIFICATIONS } from '../data/certifications';
import { CertId } from '../types';

export type NavTab = 'home' | 'practice' | 'glossary' | 'guide' | 'sources';

interface LayoutProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  selectedCertId: CertId;
  onSelectCert: (id: CertId) => void;
  onOpenProgress: () => void;
  answeredCount: number;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  onTabChange,
  selectedCertId,
  onSelectCert,
  onOpenProgress,
  answeredCount,
  children,
}) => {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: '首頁總覽', icon: <Compass className="w-4 h-4" /> },
    { id: 'practice', label: '題庫練習', icon: <FileCheck2 className="w-4 h-4" /> },
    { id: 'glossary', label: '專有名詞區', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'guide', label: '觀念與簡章', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'sources', label: '來源與爬蟲存證', icon: <ShieldCheck className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-monster-cream">
      {/* 固定小怪獸深海藍頁首 (品牌識別錨點) */}
      <header className="sticky top-0 z-40 bg-monster-navy text-white shadow-lg border-b-2 border-monster-cyan/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Logo + 品牌名稱 */}
            <button
              onClick={() => onTabChange('home')}
              className="flex items-center gap-3 text-left group focus:outline-none"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-monster-cyan bg-monster-cream shrink-0 shadow-md group-hover:scale-105 transition-transform">
                <img
                  src="./images/mascot-avatar.jpg"
                  alt="小怪獸 iPAS 認證中心"
                  className="w-full h-full object-cover scale-110"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base sm:text-lg tracking-tight text-white">
                    小怪獸 iPAS 認證中心
                  </span>
                  <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-monster-cyan/20 text-monster-cyan border border-monster-cyan/30">
                    115年度官網查核版
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 hidden sm:block">
                  六大考科題庫・考前倒數衝刺・專有名詞記憶系統
                </p>
              </div>
            </button>

            {/* 桌面版導覽 */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-monster-cyan text-monster-navy shadow-sm'
                        : 'text-slate-200 hover:bg-monster-navyLight hover:text-white'
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* 學習紀錄按鈕 */}
            <button
              onClick={onOpenProgress}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-monster-navyLight hover:bg-slate-700 border border-slate-600 text-xs sm:text-sm font-medium text-white transition-colors"
            >
              <Database className="w-4 h-4 text-monster-cyan" />
              <span className="hidden sm:inline">學習紀錄</span>
              <span className="px-1.5 py-0.5 rounded bg-monster-cyan/20 text-monster-cyan font-bold text-xs">
                {answeredCount}
              </span>
            </button>
          </div>

          {/* 手機版導覽列 */}
          <div className="flex md:hidden items-center gap-1 pb-2.5 overflow-x-auto">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-monster-cyan text-monster-navy'
                      : 'bg-monster-navyLight/60 text-slate-200'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 六大考科主題切換列 */}
        <div className="bg-slate-900/70 border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
              <BrainCircuit className="w-3.5 h-3.5 text-monster-cyan" />
              考科切換：
            </span>
            {CERTIFICATIONS.map((cert) => {
              const active = selectedCertId === cert.id;
              return (
                <button
                  key={cert.id}
                  onClick={() => onSelectCert(cert.id)}
                  style={
                    active
                      ? { backgroundColor: cert.themeColor, borderColor: cert.themeColor }
                      : undefined
                  }
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                    active
                      ? 'text-white shadow-sm scale-[1.02]'
                      : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  {cert.shortName}
                  <span className="ml-1 opacity-75 text-[10px]">({cert.officialCode})</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 主要內容區 */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      {/* 固定小怪獸深海藍頁尾 */}
      <footer className="bg-monster-navy text-slate-300 border-t-4 border-monster-cyan mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-monster-cyan bg-monster-cream shrink-0">
                <img
                  src="./images/mascot-avatar.jpg"
                  alt="小怪獸"
                  className="w-full h-full object-cover scale-110"
                />
              </div>
              <div>
                <div className="text-white font-bold text-base">小怪獸 iPAS 認證中心</div>
                <div className="text-xs text-monster-cyan font-semibold mt-0.5">
                  開發：Vince Yang
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  最後官網查核與資料更新：2026-12-19（涵蓋 115 年度最新簡章與公告試題）
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-400 max-w-xl leading-relaxed space-y-1">
              <p>
                • 本站題庫嚴格區分「官方歷屆／學習指引原題」與「AI 依官方考綱模擬補強題」，僅供教學分享與考前自學練習。
              </p>
              <p>
                • 正式考試規則、報名日期與簡章勘誤，請以經濟部產業發展署{' '}
                <a
                  href="https://ipd.nat.gov.tw/ipas/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-monster-cyan underline hover:text-white"
                >
                  iPAS 官方網站
                </a>{' '}
                公告為準。
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
