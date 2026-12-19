export type CertId = 'netzero' | 'aiap' | 'oia' | 'smartprod' | 'infosec' | 'aiot';

export type CertLevel = '初級' | '中級';

export type QuestionSourceType =
  | '官方歷屆試題'
  | '官方學習指引範例'
  | '民間考情重點改寫'
  | 'AI依考綱模擬補強';

export interface Question {
  id: string;
  certId: CertId;
  level: CertLevel;
  subject: string;
  chapter: string;
  keywords: string[];
  question: string;
  options: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  explanation: string;
  sourceType: QuestionSourceType;
  year: string;
  session: string;
  originalNo: string;
  sourceUrl: string;
  downloadedAt: string;
  verifiedStatus: '已查核' | '模擬待驗證';
  isNextYearPreview?: boolean;
}

export interface OfficialResourceLink {
  label: string;
  url: string;
  type: 'news' | 'brochure' | 'guide' | 'past-exam' | 'errata';
}

export interface LevelSpec {
  level: CertLevel;
  available: boolean;
  note?: string;
  subjects: string[];
  passingRule: string;
  targetQuestionCount: number;
}

export interface CertificationConfig {
  id: CertId;
  officialCode: string;
  name: string;
  shortName: string;
  category: string;
  tagline: string;
  themeColor: string;
  themeBgSoft: string;
  themeBorder: string;
  themeText: string;
  themeBadge: string;
  portalUrl: string;
  learningResourcesUrl: string;
  levels: LevelSpec[];
  officialLinks: OfficialResourceLink[];
  studyHighlights: {
    title: string;
    points: string[];
  }[];
  confusedPairs: {
    termA: string;
    termB: string;
    difference: string;
  }[];
}

export interface GlossaryItem {
  id: string;
  certId: CertId;
  level: CertLevel | '初/中級通用';
  abbr?: string;
  termEn: string;
  termZh: string;
  definition: string;
  examTip: string;
  confusedWith?: string;
}

export interface ExamUpdateSummary {
  certId: CertId;
  level: CertLevel;
  updatedAt: string;
  comparedPeriod: string;
  latestOfficialSession: string;
  addedOfficialCount: number;
  addedSimulatedCount: number;
  topicChanges: string[];
  questionStyles: string[];
  hotKeywords: string[];
  reviewAdvice: string;
}

export interface UserProgress {
  answered: Record<
    string,
    {
      selectedIndex: number;
      isCorrect: boolean;
      answeredAt: string;
    }
  >;
  wrongIds: string[];
  bookmarkedIds: string[];
  unfamiliarGlossaryIds: string[];
  studySessions: {
    date: string;
    certId: CertId;
    level: CertLevel;
    total: number;
    correct: number;
    mode: string;
  }[];
}
