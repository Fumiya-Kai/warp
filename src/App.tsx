import { Navigate, Route, Routes } from 'react-router-dom';
import { useStudy } from './state/StudyContext';
import { OnboardingPage } from './pages/OnboardingPage';
import { HomePage } from './pages/HomePage';
import { LearningPage } from './pages/LearningPage';
import { ReviewUnitsPage } from './pages/ReviewUnitsPage';
import { ReviewLearningPage } from './pages/ReviewLearningPage';
import { MyPage } from './pages/MyPage';

// ルーティング。未オンボーディングならアンケートへ誘導する。

export function App() {
  const { data } = useStudy();

  if (!data.onboarded) {
    return (
      <Routes>
        <Route path="*" element={<OnboardingPage />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/learn" element={<LearningPage />} />
      <Route path="/review" element={<ReviewUnitsPage />} />
      <Route path="/review/:unitId" element={<ReviewLearningPage />} />
      <Route path="/mypage" element={<MyPage />} />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}
