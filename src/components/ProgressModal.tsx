import React, { useRef } from 'react';
import { Download, Trash2, Upload, X } from 'lucide-react';
import { CERT_MAP } from '../data/certifications';
import { UserProgress } from '../types';
import { exportProgressJson } from '../utils/storage';

interface ProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: UserProgress;
  onImportProgress: (next: UserProgress) => void;
  onResetProgress: () => void;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({
  isOpen,
  onClose,
  progress,
  onImportProgress,
  onResetProgress,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const answeredEntries = Object.values(progress.answered);
  const totalAnswered = answeredEntries.length;
  const totalCorrect = answeredEntries.filter((a) => a.isCorrect).length;
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ipas-progress-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const data = parsed.data ?? parsed;
        if (data && typeof data.answered === 'object') {
          onImportProgress(data as UserProgress);
          alert('學習紀錄已成功匯入！');
        } else {
          alert('檔案格式不正確，請選擇本站匯出的 JSON 備份檔。');
        }
      } catch {
        alert('無法解析 JSON 檔案。');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-lg font-extrabold text-monster-navy">學習紀錄與備份管理</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 統計數據 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <div className="text-xs text-slate-500">累計作答</div>
            <div className="text-xl font-black text-monster-navy">{totalAnswered} 題</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <div className="text-xs text-slate-500">整體正確率</div>
            <div className="text-xl font-black text-emerald-600">{accuracy}%</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <div className="text-xs text-slate-500">待重練錯題</div>
            <div className="text-xl font-black text-rose-600">{progress.wrongIds.length} 題</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <div className="text-xs text-slate-500">收藏／不熟名詞</div>
            <div className="text-xl font-black text-amber-600">
              {progress.bookmarkedIds.length} / {progress.unfamiliarGlossaryIds.length}
            </div>
          </div>
        </div>

        {/* 最近練習紀錄 */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">最近練習紀錄</h3>
          {progress.studySessions.length === 0 ? (
            <p className="text-xs text-slate-400 py-3">尚無完整交卷紀錄，快去題庫練習試試看！</p>
          ) : (
            <div className="space-y-2 max-h-44 overflow-y-auto">
              {progress.studySessions.slice(0, 8).map((s, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-lg border border-slate-100"
                >
                  <div>
                    <span className="font-bold text-slate-800">
                      {CERT_MAP[s.certId]?.shortName ?? s.certId} ({s.level})
                    </span>
                    <span className="text-slate-500 ml-2">{s.mode}</span>
                  </div>
                  <div className="font-bold text-emerald-700">
                    {s.correct}/{s.total} 題 ({s.date.slice(0, 10)})
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 匯出 / 匯入 / 重置 */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-monster-navy text-white text-xs font-bold hover:bg-monster-navyLight"
            >
              <Download className="w-3.5 h-3.5" />
              匯出 JSON 備份
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50"
            >
              <Upload className="w-3.5 h-3.5" />
              匯入備份
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>

          <button
            onClick={() => {
              if (window.confirm('確定要清除本機所有作答與錯題紀錄嗎？建議先匯出備份。')) {
                onResetProgress();
              }
            }}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            清除紀錄
          </button>
        </div>
      </div>
    </div>
  );
};
