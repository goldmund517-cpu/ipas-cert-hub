import React, { useEffect, useState } from 'react';
import { GlossaryView } from './components/GlossaryView';
import { HomeOverview } from './components/HomeOverview';
import { Layout, NavTab } from './components/Layout';
import { PracticeHub } from './components/PracticeHub';
import { ProgressModal } from './components/ProgressModal';
import { SourcesReliabilityView } from './components/SourcesReliabilityView';
import { StudyGuideView } from './components/StudyGuideView';
import { CertId, CertLevel, Question, UserProgress } from './types';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from './utils/storage';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedCertId, setSelectedCertId] = useState<CertId>('netzero');
  const [practiceInitialLevel, setPracticeInitialLevel] = useState<CertLevel | undefined>(undefined);
  const [practiceInitialPreset, setPracticeInitialPreset] = useState<string | undefined>(undefined);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [isProgressOpen, setIsProgressOpen] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleNavigate = (tab: NavTab, level?: CertLevel, presetMode?: string) => {
    setPracticeInitialLevel(level);
    setPracticeInitialPreset(presetMode);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordAnswer = (question: Question, selectedIndex: number) => {
    const isCorrect = selectedIndex === question.answerIndex;
    setProgress((prev) => {
      const nextWrong = isCorrect
        ? prev.wrongIds.filter((id) => id !== question.id)
        : prev.wrongIds.includes(question.id)
        ? prev.wrongIds
        : [...prev.wrongIds, question.id];

      return {
        ...prev,
        answered: {
          ...prev.answered,
          [question.id]: {
            selectedIndex,
            isCorrect,
            answeredAt: new Date().toISOString(),
          },
        },
        wrongIds: nextWrong,
      };
    });
  };

  const handleToggleBookmark = (questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(questionId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== questionId)
          : [...prev.bookmarkedIds, questionId],
      };
    });
  };

  const handleToggleUnfamiliarGlossary = (glossaryId: string) => {
    setProgress((prev) => {
      const exists = prev.unfamiliarGlossaryIds.includes(glossaryId);
      return {
        ...prev,
        unfamiliarGlossaryIds: exists
          ? prev.unfamiliarGlossaryIds.filter((id) => id !== glossaryId)
          : [...prev.unfamiliarGlossaryIds, glossaryId],
      };
    });
  };

  const handleFinishSession = (summary: {
    certId: CertId;
    level: CertLevel;
    total: number;
    correct: number;
    mode: string;
  }) => {
    setProgress((prev) => ({
      ...prev,
      studySessions: [
        {
          date: new Date().toISOString(),
          ...summary,
        },
        ...prev.studySessions,
      ].slice(0, 50),
    }));
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={(tab) => handleNavigate(tab)}
      selectedCertId={selectedCertId}
      onSelectCert={(id) => {
        setSelectedCertId(id);
        if (activeTab === 'home') {
          handleNavigate('practice');
        }
      }}
      onOpenProgress={() => setIsProgressOpen(true)}
      answeredCount={Object.keys(progress.answered).length}
    >
      {activeTab === 'home' && (
        <HomeOverview
          selectedCertId={selectedCertId}
          onSelectCert={setSelectedCertId}
          onNavigate={handleNavigate}
        />
      )}

      {activeTab === 'practice' && (
        <PracticeHub
          selectedCertId={selectedCertId}
          initialLevel={practiceInitialLevel}
          initialPreset={practiceInitialPreset}
          progress={progress}
          onRecordAnswer={handleRecordAnswer}
          onToggleBookmark={handleToggleBookmark}
          onFinishSession={handleFinishSession}
          onNavigate={(tab) => handleNavigate(tab)}
        />
      )}

      {activeTab === 'glossary' && (
        <GlossaryView
          selectedCertId={selectedCertId}
          unfamiliarIds={progress.unfamiliarGlossaryIds}
          onToggleUnfamiliar={handleToggleUnfamiliarGlossary}
        />
      )}

      {activeTab === 'guide' && <StudyGuideView selectedCertId={selectedCertId} />}

      {activeTab === 'sources' && <SourcesReliabilityView />}

      <ProgressModal
        isOpen={isProgressOpen}
        onClose={() => setIsProgressOpen(false)}
        progress={progress}
        onImportProgress={(next) => setProgress(next)}
        onResetProgress={() => setProgress(DEFAULT_PROGRESS)}
      />
    </Layout>
  );
}

export default App;
