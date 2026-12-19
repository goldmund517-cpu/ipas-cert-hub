import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { CERT_MAP } from '../data/certifications';
import { EXAM_UPDATES } from '../data/examUpdates';
import { getQuestionsByTrack, getTrackStats } from '../data/questions';
import { CertId, CertLevel, Question, QuestionSourceType, UserProgress } from '../types';
import { NavTab } from './Layout';

interface PracticeHubProps {
  selectedCertId: CertId;
  initialLevel?: CertLevel;
  initialPreset?: string;
  progress: UserProgress;
  onRecordAnswer: (question: Question, selectedIndex: number) => void;
  onToggleBookmark: (questionId: string) => void;
  onFinishSession: (summary: {
    certId: CertId;
    level: CertLevel;
    total: number;
    correct: number;
    mode: string;
  }) => void;
  onNavigate: (tab: NavTab) => void;
}

type CountdownStage = 'custom' | '90days' | '30days' | '7days' | '1day';

const COUNTDOWN_PRESETS: {
  id: Exclude<CountdownStage, 'custom'>;
  label: string;
  daysLabel: string;
  count: number;
  desc: string;
  tip: string;
}[] = [
  {
    id: '90days',
    label: '打底期',
    daysLabel: '考前 60～90 天',
    count: 50,
    desc: '大題量熟悉各章節考綱與歷屆題感，優先練習未做過題目。',
    tip: '建議每次 50～100 題，搭配詳解建立知識架構。',
  },
  {
    id: '30days',
    label: '強化期',
    daysLabel: '考前 14～30 天',
    count: 30,
    desc: '中題量穩定練習，加強錯題重練與易混淆觀念對比。',
    tip: '建議開始篩選「錯題」與「官方歷屆試題」反覆檢核。',
  },
  {
    id: '7days',
    label: '衝刺期',
    daysLabel: '考前 3～7 天',
    count: 10,
    desc: '題量遞減維持手感，避免過度刷題造成疲勞，同步強化關鍵名詞。',
    tip: '練完 10 題後，請點擊前往「專有名詞區」複習高頻詞條。',
  },
  {
    id: '1day',
    label: '考前最後 1 天',
    daysLabel: '臨陣磨槍',
    count: 5,
    desc: '僅練 5 題代表性題目維持作答手感，核心重心全面轉往「專有名詞區」！',
    tip: '不要再大量刷陌生題！請優先背誦「不熟的專有名詞卡」與考前公式。',
  },
];

export const PracticeHub: React.FC<PracticeHubProps> = ({
  selectedCertId,
  initialLevel,
  initialPreset,
  progress,
  onRecordAnswer,
  onToggleBookmark,
  onFinishSession,
  onNavigate,
}) => {
  const cert = CERT_MAP[selectedCertId];
  const availableLevels = cert.levels.filter((l) => l.available);

  const [level, setLevel] = useState<CertLevel>(initialLevel ?? '初級');
  const [subjectFilter, setSubjectFilter] = useState<string>('ALL');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [includeSimulated, setIncludeSimulated] = useState(true);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [preferUnanswered, setPreferUnanswered] = useState(true);
  const [countdownStage, setCountdownStage] = useState<CountdownStage>(
    initialPreset === '1day' ? '1day' : 'custom'
  );
  const [questionCount, setQuestionCount] = useState<number>(initialPreset === '1day' ? 5 : 10);
  const [timedMode, setTimedMode] = useState(false);

  // 作答中狀態
  const [activeQuestions, setActiveQuestions] = useState<Question[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [sessionAnswers, setSessionAnswers] = useState<Record<string, number>>({});
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (!cert.levels.some((l) => l.level === level && l.available)) {
      setLevel(availableLevels[0]?.level ?? '初級');
    }
    setActiveQuestions(null);
    setIsCompleted(false);
  }, [selectedCertId]);

  useEffect(() => {
    if (initialLevel && cert.levels.some((l) => l.level === initialLevel && l.available)) {
      setLevel(initialLevel);
    }
  }, [initialLevel, selectedCertId]);

  useEffect(() => {
    if (initialPreset === '1day') {
      setCountdownStage('1day');
      setQuestionCount(5);
    }
  }, [initialPreset]);

  useEffect(() => {
    if (!activeQuestions || isCompleted || !timedMode) return;
    const timer = setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [activeQuestions, isCompleted, timedMode]);

  const currentLevelSpec = cert.levels.find((l) => l.level === level) ?? cert.levels[0];
  const latestExamUpdate = EXAM_UPDATES.find(
    (u) => u.certId === selectedCertId && u.level === level
  );

  // 切換考科或級別時，預設選取全部考科
  useEffect(() => {
    setSubjectFilter('ALL');
  }, [selectedCertId, level]);

  const resolveCanonicalSubject = (rawSubj: string): string => {
    const norm = rawSubj.replace(/\s+/g, '');
    for (const s of currentLevelSpec.subjects) {
      if (s.replace(/\s+/g, '') === norm) return s;
    }
    if (norm.includes('淨零碳盤查') || norm.includes('溫室氣體盤查')) {
      return currentLevelSpec.subjects[1] ?? rawSubj;
    }
    if (norm.includes('人工智慧技術應用')) {
      return currentLevelSpec.subjects[0] ?? rawSubj;
    }
    if (norm.includes('智慧製造系統整合')) {
      return currentLevelSpec.subjects[1] ?? rawSubj;
    }
    return rawSubj;
  };
  const trackStats = getTrackStats(selectedCertId, level);
  const rawPool = useMemo(() => getQuestionsByTrack(selectedCertId, level), [selectedCertId, level]);

  const filteredPool = useMemo(() => {
    return rawPool.filter((q) => {
      if (!includeSimulated && !q.sourceType.startsWith('官方')) return false;
      const canonicalSubj = resolveCanonicalSubject(q.subject);
      if (subjectFilter !== 'ALL' && canonicalSubj !== subjectFilter) return false;
      if (sourceFilter === 'OFFICIAL' && !q.sourceType.startsWith('官方')) return false;
      if (sourceFilter === 'SIMULATED' && q.sourceType.startsWith('官方')) return false;
      if (sourceFilter === 'NEXT_YEAR' && !q.isNextYearPreview) return false;
      if (onlyWrong && !progress.wrongIds.includes(q.id)) return false;
      if (onlyBookmarked && !progress.bookmarkedIds.includes(q.id)) return false;
      return true;
    });
  }, [rawPool, includeSimulated, subjectFilter, sourceFilter, onlyWrong, onlyBookmarked, progress, currentLevelSpec]);

  const selectPreset = (presetId: Exclude<CountdownStage, 'custom'>, count: number) => {
    setCountdownStage(presetId);
    setQuestionCount(count);
  };

  const startPractice = () => {
    if (filteredPool.length === 0) return;

    let pool = [...filteredPool];
    if (preferUnanswered) {
      const unanswered = pool.filter((q) => !progress.answered[q.id]);
      const answered = pool.filter((q) => progress.answered[q.id]);
      unanswered.sort(() => Math.random() - 0.5);
      answered.sort(() => Math.random() - 0.5);
      pool = [...unanswered, ...answered];
    } else {
      pool.sort(() => Math.random() - 0.5);
    }

    const picked = pool.slice(0, Math.min(questionCount, pool.length));
    setActiveQuestions(picked);
    setCurrentIdx(0);
    setSessionAnswers({});
    setSecondsElapsed(0);
    setIsCompleted(false);
  };

  const handleSelectOption = (q: Question, idx: number) => {
    if (sessionAnswers[q.id] !== undefined) return;
    setSessionAnswers((prev) => ({ ...prev, [q.id]: idx }));
    onRecordAnswer(q, idx);
  };

  const finishQuiz = () => {
    if (!activeQuestions) return;
    const correctCount = activeQuestions.filter(
      (q) => sessionAnswers[q.id] === q.answerIndex
    ).length;
    setIsCompleted(true);
    onFinishSession({
      certId: selectedCertId,
      level,
      total: activeQuestions.length,
      correct: correctCount,
      mode: countdownStage === '1day' ? '考前1天手感模式' : timedMode ? '計時測驗' : '逐題練習',
    });
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // === 結算畫面 ===
  if (activeQuestions && isCompleted) {
    const correctCount = activeQuestions.filter(
      (q) => sessionAnswers[q.id] === q.answerIndex
    ).length;
    const score = Math.round((correctCount / activeQuestions.length) * 100);
    const resultAvatar =
      countdownStage === '1day'
        ? './images/avatars/sleepy.webp'
        : score >= 70
        ? './images/avatars/boba.webp'
        : './images/avatars/shock.webp';

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="rounded-2xl bg-white p-6 sm:p-8 border-2 border-monster-cyan shadow-md text-center space-y-4">
          <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-4 border-monster-cyan shadow-md">
            <img
              src={resultAvatar}
              alt="小怪獸"
              className="w-full h-full object-cover scale-105"
            />
          </div>
          <h2 className="text-2xl font-extrabold text-monster-navy">
            練習完成！{cert.name}（{level}）
          </h2>
          <div className="flex justify-center gap-6 py-2">
            <div>
              <div className="text-xs text-slate-500">本次得分</div>
              <div className="text-3xl font-black text-monster-navy">{score} 分</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">答對題數</div>
              <div className="text-3xl font-black text-emerald-600">
                {correctCount} / {activeQuestions.length}
              </div>
            </div>
            {timedMode && (
              <div>
                <div className="text-xs text-slate-500">作答時間</div>
                <div className="text-3xl font-black text-slate-700">{formatTime(secondsElapsed)}</div>
              </div>
            )}
          </div>

          {countdownStage === '1day' || countdownStage === '7days' ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-left text-xs text-amber-900 space-y-2">
              <div className="font-bold flex items-center gap-1.5 text-sm">
                <Flame className="w-4 h-4 text-monster-coral" />
                小怪獸考前提醒：手感熱身已完成！
              </div>
              <p>
                距離考試只剩最後衝刺時間，不建議再大量刷題。現在請直接前往「專有名詞區」，把標記為「不熟」的縮寫與易混淆觀念快速掃過一遍！
              </p>
              <button
                onClick={() => onNavigate('glossary')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-monster-coral text-white font-bold hover:opacity-90"
              >
                <Sparkles className="w-4 h-4" />
                立即前往專有名詞區快篩
              </button>
            </div>
          ) : null}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setActiveQuestions(null);
                setIsCompleted(false);
              }}
              className="px-5 py-2.5 rounded-xl bg-monster-navy text-white font-bold text-sm hover:bg-monster-navyLight"
            >
              返回練習設定
            </button>
            <button
              onClick={startPractice}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-monster-cyan text-monster-navy font-bold text-sm hover:bg-sky-300"
            >
              <RotateCcw className="w-4 h-4" />
              再抽一輪新題目
            </button>
          </div>
        </div>
      </div>
    );
  }

  // === 作答中畫面 ===
  if (activeQuestions) {
    const q = activeQuestions[currentIdx];
    const selected = sessionAnswers[q.id];
    const hasAnswered = selected !== undefined;
    const isBookmarked = progress.bookmarkedIds.includes(q.id);
    const isOfficial = q.sourceType.startsWith('官方');

    return (
      <div className="max-w-4xl mx-auto space-y-5">
        {/* 頂部進度條 */}
        <div className="rounded-xl bg-white p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="px-2.5 py-1 rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: cert.themeColor }}
            >
              {cert.shortName} ・ {level}
            </span>
            <span className="text-sm font-bold text-slate-800">
              第 {currentIdx + 1} / {activeQuestions.length} 題
            </span>
          </div>

          <div className="flex items-center gap-3">
            {timedMode && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                <Timer className="w-3.5 h-3.5" />
                {formatTime(secondsElapsed)}
              </span>
            )}
            <button
              onClick={() => onToggleBookmark(q.id)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                isBookmarked
                  ? 'bg-amber-50 border-amber-300 text-amber-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {isBookmarked ? '已收藏' : '收藏'}
            </button>
            <button
              onClick={() => setActiveQuestions(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              結束返回
            </button>
          </div>
        </div>

        {/* 題目卡片 */}
        <div className="rounded-2xl bg-white p-5 sm:p-7 border border-slate-200 shadow-sm space-y-5">
          {/* 來源與編號標示（依建置規則） */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono font-bold">
              {q.id}
            </span>
            <span
              className={`px-2 py-0.5 rounded font-bold ${
                isOfficial
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-indigo-100 text-indigo-800'
              }`}
            >
              {q.sourceType}
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              考科：{q.subject}
            </span>
            {q.isNextYearPreview && (
              <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">
                明年新考綱預警題
              </span>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
            {q.question}
          </h3>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const isSelected = selected === idx;
              const isCorrectOption = idx === q.answerIndex;
              let btnClass =
                'border-slate-200 bg-white hover:bg-slate-50 text-slate-800';

              if (hasAnswered) {
                if (isCorrectOption) {
                  btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                } else if (isSelected && !isCorrectOption) {
                  btnClass = 'border-rose-400 bg-rose-50 text-rose-900';
                } else {
                  btnClass = 'border-slate-200 bg-slate-50/50 text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(q, idx)}
                  className={`w-full text-left p-3.5 sm:p-4 rounded-xl border-2 transition-all flex items-start gap-3 ${btnClass}`}
                >
                  <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-sm sm:text-base flex-1">{opt}</span>
                  {hasAnswered && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {hasAnswered && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* 顯示答案與完整來源資訊 */}
          {hasAnswered && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 border-b border-slate-200 pb-2.5">
                <div>
                  <strong>來源性質：</strong>
                  {q.sourceType}（{q.year} 年度 / {q.session} / 原題號：{q.originalNo}）
                </div>
                <a
                  href={q.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-monster-navy font-semibold hover:underline"
                >
                  查核來源連結
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="text-base sm:text-lg text-slate-800 leading-relaxed">
                <span className="font-bold text-monster-navy">本站教學解析：</span>
                {q.explanation}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-slate-500">相關關鍵詞：</span>
                {q.keywords.map((kw) => (
                  <button
                    key={kw}
                    onClick={() => onNavigate('glossary')}
                    className="px-2.5 py-1 rounded-full bg-monster-cyanSoft text-monster-navy text-xs font-semibold hover:underline"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 上下題導覽 */}
          <div className="flex items-center justify-between pt-2">
            <button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => i - 1)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              上一題
            </button>

            {currentIdx < activeQuestions.length - 1 ? (
              <button
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="px-5 py-2 rounded-xl bg-monster-navy text-white text-xs font-bold hover:bg-monster-navyLight"
              >
                下一題 →
              </button>
            ) : (
              <button
                onClick={finishQuiz}
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
              >
                完成並查看結算
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // === 練習設定首頁 ===
  return (
    <div className="space-y-6">
      {/* 練題前必看：該科最近怎麼考／本次更新重點（滿版主題色卡片） */}
      {latestExamUpdate && (
        <section
          className={`rounded-2xl bg-white border-2 ${cert.themeBorder} shadow-sm overflow-hidden`}
        >
          <div
            className="px-5 py-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ backgroundColor: cert.themeColor }}
          >
            <div className="flex items-center gap-2.5">
              <TrendingUp className="w-5 h-5 shrink-0" />
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h2 className="font-bold text-lg">
                    最近怎麼考／本次更新重點 — {cert.name} ({cert.officialCode})
                  </h2>
                  <span className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-black/20 text-xs font-semibold text-white">
                    {currentLevelSpec.subjects.map((subj, idx) => (
                      <span key={subj}>
                        {idx > 0 && '｜ '}
                        科目{['一', '二', '三', '四'][idx] ?? idx + 1}：{subj}
                      </span>
                    ))}
                  </span>
                </div>
                <p className="text-xs text-white/85 mt-0.5">
                  練題前先看上一期新增核心考點、題庫組成與官方最新公告期別
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-black/20 p-1 rounded-xl self-start sm:self-auto">
              {cert.levels.map((lvl) => (
                <button
                  key={lvl.level}
                  disabled={!lvl.available}
                  onClick={() => setLevel(lvl.level)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    !lvl.available
                      ? 'text-white/40 cursor-not-allowed'
                      : level === lvl.level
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

          <div className="p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4 text-slate-400" />
                  比較基準與最新公告期別
                </div>
                <div className="text-sm font-bold text-slate-800 mt-1">
                  {latestExamUpdate.latestOfficialSession}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  基準：{latestExamUpdate.comparedPeriod}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-slate-400" />
                  實際去重可作答題數（目標 250 題）
                </div>
                <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {trackStats.total} 題
                </div>
                <div className="text-xs text-slate-600 mt-0.5 flex flex-wrap gap-2">
                  <span className="text-emerald-700 font-semibold">
                    官方原題/指引 {trackStats.officialCount} 題
                  </span>
                  <span>•</span>
                  <span className="text-indigo-700 font-semibold">
                    考情/模擬補強 {trackStats.communityCount + trackStats.simulatedCount} 題
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-amber-50/70 p-3.5 border border-amber-200">
                <div className="text-xs font-bold text-amber-800">小怪獸複習建議</div>
                <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                  {latestExamUpdate.reviewAdvice}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <h3 className="text-xs font-bold text-slate-800 mb-1.5">📌 上一期核心新增與主題變化</h3>
                <ul className="space-y-1 text-xs text-slate-700">
                  {latestExamUpdate.topicChanges.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-800 mb-1.5">📝 近期出題方式觀察</h3>
                <ul className="space-y-1 text-xs text-slate-700">
                  {latestExamUpdate.questionStyles.map((style, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-monster-navy mt-1.5 shrink-0" />
                      <span>{style}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-800 mb-1.5">🔥 高頻關鍵詞（點選看解釋）</h3>
                <div className="flex flex-wrap gap-1.5">
                  {latestExamUpdate.hotKeywords.map((kw) => (
                    <button
                      key={kw}
                      onClick={() => onNavigate('glossary')}
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${cert.themeBgSoft} ${cert.themeText} ${cert.themeBorder} hover:opacity-80`}
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">官方原件直連：</span>
              {cert.officialLinks.map((link) => (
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
          </div>
        </section>
      )}

      {/* 考前倒數 4 階段衝刺引導 */}
      <section className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-monster-navy flex items-center gap-2">
              <Clock className="w-5 h-5 text-monster-coral" />
              考前倒數衝刺階段（依剩餘天數自動調整題量與策略）
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              距離考試越近，刷題量越應遞減，最後 1～3 天專注手感與專有名詞記憶。
            </p>
          </div>
          {countdownStage !== 'custom' && (
            <button
              onClick={() => setCountdownStage('custom')}
              className="text-xs font-semibold text-slate-500 underline self-start sm:self-auto"
            >
              恢復自訂題數
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {COUNTDOWN_PRESETS.map((preset) => {
            const active = countdownStage === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => selectPreset(preset.id, preset.count)}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  active
                    ? 'border-monster-coral bg-orange-50/70 shadow-sm'
                    : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-monster-coral">{preset.daysLabel}</span>
                  <span className="px-2 py-0.5 rounded-full bg-monster-navy text-white text-[11px] font-bold">
                    {preset.count} 題/回
                  </span>
                </div>
                <div className="font-extrabold text-sm text-slate-900 mt-1">{preset.label}</div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{preset.desc}</p>
              </button>
            );
          })}
        </div>

        {countdownStage === '1day' && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-xs text-rose-900 space-y-1">
              <div className="font-bold text-sm flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                考前最後 1 天建議：先做 5 題保持手感，接著立刻背專有名詞！
              </div>
              <p>過度刷大量新題容易在考前產生焦慮，建議把精力集中在高頻縮寫與易混淆名詞。</p>
            </div>
            <button
              onClick={() => onNavigate('glossary')}
              className="shrink-0 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
            >
              直接去專有名詞區 →
            </button>
          </div>
        )}
      </section>

      {/* 詳細練習篩選條件 */}
      <section className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-monster-navy">
              {cert.name}（{cert.officialCode}）— 題庫篩選與抽題設定
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{currentLevelSpec.passingRule}</p>
          </div>

          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-900 font-medium max-w-md">
            💾 練習進度與錯題僅自動儲存於<strong>本機瀏覽器</strong>；若需更換電腦或手機接續練習，請點右上角「學習紀錄」下載備份檔並匯入。
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {cert.levels.map((lvl) => (
              <button
                key={lvl.level}
                disabled={!lvl.available}
                onClick={() => setLevel(lvl.level)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  !lvl.available
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    : level === lvl.level
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
                style={
                  lvl.available && level === lvl.level
                    ? { backgroundColor: cert.themeColor }
                    : undefined
                }
              >
                {lvl.level}
                {!lvl.available && ' (官方未設)'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 考科下拉選單（含科目一/二/三編號與官方/模擬題數配比） */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">選擇考科</label>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="ALL">全部考科（綜合練習）</option>
              {currentLevelSpec.subjects.map((subj, idx) => {
                const subjAll = rawPool.filter((q) => resolveCanonicalSubject(q.subject) === subj);
                const subjOfficial = subjAll.filter((q) => q.sourceType.startsWith('官方')).length;
                const subjSim = subjAll.length - subjOfficial;
                const count = includeSimulated ? subjAll.length : subjOfficial;
                return (
                  <option key={subj} value={subj}>
                    科目{['一', '二', '三', '四'][idx] ?? idx + 1}：{subj}（共 {count} 題｜官方 {subjOfficial} ＋ 模擬 {includeSimulated ? subjSim : 0}）
                  </option>
                );
              })}
            </select>
          </div>

          {/* 題目來源篩選 */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">題目來源分層</label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="ALL">全部來源（含官方＋模擬補強）</option>
              <option value="OFFICIAL">僅官方原題／官方學習指引</option>
              <option value="SIMULATED">僅民間考情與 AI 模擬補強題</option>
              <option value="NEXT_YEAR">明年新考綱預警擴充題</option>
            </select>
          </div>

          {/* 練習題數 */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">練習題數</label>
            <div className="flex gap-1.5">
              {[5, 10, 30, 50, 100].map((num) => (
                <button
                  key={num}
                  onClick={() => {
                    setCountdownStage('custom');
                    setQuestionCount(num);
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border ${
                    questionCount === num
                      ? 'bg-monster-navy text-white border-monster-navy'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 進階勾選 */}
        <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-slate-700">
          <label className="inline-flex items-center gap-2 cursor-pointer text-monster-navy font-bold">
            <input
              type="checkbox"
              checked={includeSimulated}
              onChange={(e) => setIncludeSimulated(e.target.checked)}
              className="rounded text-monster-navy"
            />
            包含模擬考題（取消勾選則僅考官方試題）
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={preferUnanswered}
              onChange={(e) => setPreferUnanswered(e.target.checked)}
              className="rounded text-monster-navy"
            />
            優先抽取未做過的題目
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyWrong}
              onChange={(e) => setOnlyWrong(e.target.checked)}
              className="rounded text-monster-navy"
            />
            只練我的錯題（目前 {progress.wrongIds.length} 題）
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyBookmarked}
              onChange={(e) => setOnlyBookmarked(e.target.checked)}
              className="rounded text-monster-navy"
            />
            只練收藏題目（目前 {progress.bookmarkedIds.length} 題）
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={timedMode}
              onChange={(e) => setTimedMode(e.target.checked)}
              className="rounded text-monster-navy"
            />
            開啟計時測驗
          </label>
        </div>

        {/* 開始按鈕列 */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            符合條件題數：<strong className="text-slate-900 text-sm">{filteredPool.length}</strong> 題
            {filteredPool.length < questionCount && filteredPool.length > 0 && (
              <span className="ml-2 text-amber-700">
                （可用題數少於 {questionCount} 題，將依實際可用題數出題）
              </span>
            )}
          </div>

          <button
            disabled={filteredPool.length === 0}
            onClick={startPractice}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-monster-navy hover:bg-monster-navyLight disabled:opacity-40 text-white font-bold text-sm shadow-md transition-all"
          >
            <Play className="w-4 h-4 text-monster-cyan" />
            開始抽題練習（{Math.min(questionCount, filteredPool.length)} 題）
          </button>
        </div>
      </section>
    </div>
  );
};
