import React, { useMemo, useState } from 'react';
import { BookMarked, Flame, RotateCw, Search, Sparkles } from 'lucide-react';
import { CERT_MAP } from '../data/certifications';
import { GLOSSARY_ITEMS } from '../data/glossary';
import { CertId } from '../types';

interface GlossaryViewProps {
  selectedCertId: CertId;
  unfamiliarIds: string[];
  onToggleUnfamiliar: (id: string) => void;
}

export const GlossaryView: React.FC<GlossaryViewProps> = ({
  selectedCertId,
  unfamiliarIds,
  onToggleUnfamiliar,
}) => {
  const cert = CERT_MAP[selectedCertId];
  const [filterScope, setFilterScope] = useState<'current' | 'all'>('current');
  const [onlyUnfamiliar, setOnlyUnfamiliar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const items = useMemo(() => {
    return GLOSSARY_ITEMS.filter((item) => {
      if (filterScope === 'current' && item.certId !== selectedCertId) return false;
      if (onlyUnfamiliar && !unfamiliarIds.includes(item.id)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.abbr ?? ''} ${item.termEn} ${item.termZh} ${item.definition}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [filterScope, selectedCertId, onlyUnfamiliar, searchQuery, unfamiliarIds]);

  const currentCard = items[cardIndex] ?? items[0];

  return (
    <div className="space-y-6">
      {/* 標題與考前必背說明 */}
      <section className="rounded-2xl bg-monster-navy text-white p-6 shadow-md border border-monster-cyan/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-monster-cyan">
            <Sparkles className="w-4 h-4" />
            考前 1～3 天核心衝刺區
          </div>
          <h1 className="text-2xl font-extrabold">專有名詞與中英文對照快篩區</h1>
          <p className="text-xs sm:text-sm text-slate-300">
            iPAS 考題常考英文縮寫與易混淆觀念對比。可將不熟的詞條標記起來，考前最後一天開啟「翻卡記憶模式」專攻不熟詞條！
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setFlashcardMode(!flashcardMode);
              setCardIndex(0);
              setIsFlipped(false);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
              flashcardMode
                ? 'bg-monster-coral text-white'
                : 'bg-monster-cyan text-monster-navy hover:bg-sky-300'
            }`}
          >
            <RotateCw className="w-4 h-4" />
            {flashcardMode ? '切換回清單模式' : '啟動翻卡記憶模式'}
          </button>
        </div>
      </section>

      {/* 搜尋與篩選列 */}
      <section className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setFilterScope('current');
              setCardIndex(0);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
              filterScope === 'current'
                ? 'text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            style={filterScope === 'current' ? { backgroundColor: cert.themeColor } : undefined}
          >
            只看「{cert.shortName}」
          </button>
          <button
            onClick={() => {
              setFilterScope('all');
              setCardIndex(0);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
              filterScope === 'all'
                ? 'bg-monster-navy text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            全部六科詞條 ({GLOSSARY_ITEMS.length})
          </button>

          <button
            onClick={() => {
              setOnlyUnfamiliar(!onlyUnfamiliar);
              setCardIndex(0);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
              onlyUnfamiliar
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-monster-coral" />
            只看不熟詞條 ({unfamiliarIds.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCardIndex(0);
            }}
            placeholder="搜尋縮寫、中英文或關鍵字..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-monster-cyan"
          />
        </div>
      </section>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center border border-slate-200 text-slate-500 text-sm">
          找不到符合條件的專有名詞（若勾選「只看不熟詞條」，請先在詞條上標記不熟的項目）。
        </div>
      ) : flashcardMode && currentCard ? (
        /* === 翻卡記憶模式 === */
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="text-center text-xs font-bold text-slate-500">
            第 {cardIndex + 1} / {items.length} 張卡片（點擊卡片翻面看解答）
          </div>

          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="cursor-pointer rounded-3xl bg-white border-2 border-monster-cyan shadow-lg p-8 min-h-[280px] flex flex-col justify-between transition-all hover:shadow-xl"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                {CERT_MAP[currentCard.certId].shortName} ・ {currentCard.level}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleUnfamiliar(currentCard.id);
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  unfamiliarIds.includes(currentCard.id)
                    ? 'bg-rose-100 border-rose-300 text-rose-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                {unfamiliarIds.includes(currentCard.id) ? '★ 已標記不熟' : '☆ 標記為不熟'}
              </button>
            </div>

            {!isFlipped ? (
              <div className="text-center py-8 space-y-2">
                {currentCard.abbr && (
                  <div className="text-3xl font-black text-monster-navy tracking-wide">
                    {currentCard.abbr}
                  </div>
                )}
                <div className="text-lg font-bold text-slate-700">{currentCard.termEn}</div>
                <div className="text-xs text-slate-400 pt-3">點擊卡片翻面查看中文定義與考點</div>
              </div>
            ) : (
              <div className="py-4 space-y-3 text-left">
                <div className="text-xl font-extrabold text-monster-navy">
                  {currentCard.termZh}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{currentCard.definition}</p>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                  <strong>考點提示：</strong>
                  {currentCard.examTip}
                </div>
                {currentCard.confusedWith && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900">
                    <strong>易混淆對比：</strong>
                    {currentCard.confusedWith}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-center gap-3">
            <button
              disabled={cardIndex === 0}
              onClick={() => {
                setCardIndex((i) => i - 1);
                setIsFlipped(false);
              }}
              className="px-5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              ← 上一張
            </button>
            <button
              disabled={cardIndex >= items.length - 1}
              onClick={() => {
                setCardIndex((i) => i + 1);
                setIsFlipped(false);
              }}
              className="px-5 py-2 rounded-xl bg-monster-navy text-white text-xs font-bold disabled:opacity-40"
            >
              下一張 →
            </button>
          </div>
        </div>
      ) : (
        /* === 清單瀏覽模式 === */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const itemCert = CERT_MAP[item.certId];
            const isUnfamiliar = unfamiliarIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-2xl bg-white p-5 border transition-all shadow-sm space-y-3 ${
                  isUnfamiliar ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="px-2 py-0.5 rounded text-[11px] font-bold text-white"
                        style={{ backgroundColor: itemCert.themeColor }}
                      >
                        {itemCert.shortName}
                      </span>
                      <span className="text-[11px] text-slate-500 font-semibold">{item.level}</span>
                    </div>
                    <h3 className="font-extrabold text-base text-slate-900">
                      {item.abbr ? `${item.abbr} — ` : ''}
                      {item.termZh}
                    </h3>
                    <div className="text-xs text-slate-500 font-medium">{item.termEn}</div>
                  </div>

                  <button
                    onClick={() => onToggleUnfamiliar(item.id)}
                    className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                      isUnfamiliar
                        ? 'bg-rose-100 border-rose-300 text-rose-700'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    {isUnfamiliar ? '不熟' : '標記不熟'}
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {item.definition}
                </p>

                <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-3 text-xs text-amber-900">
                  <strong>考前提醒：</strong>
                  {item.examTip}
                </div>

                {item.confusedWith && (
                  <div className="rounded-xl bg-slate-100 p-2.5 text-xs text-slate-700">
                    <strong>易混淆：</strong>
                    {item.confusedWith}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
