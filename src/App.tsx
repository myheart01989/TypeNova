import React from 'react';
import { Layout } from './components/Layout';
import { TypingStoreProvider, useTypingStore } from './hooks/useTypingStore';
import { DashboardPage } from './pages/DashboardPage';
import { LearnPage } from './pages/LearnPage';
import { TypingTestPage } from './pages/TypingTestPage';
import { PracticePage } from './pages/PracticePage';
import { GamesPage } from './pages/GamesPage';
import { ChallengesPage } from './pages/ChallengesPage';
import { ProgressPage } from './pages/ProgressPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { AiCoachPage } from './pages/AiCoachPage';
import { SettingsPage } from './pages/SettingsPage';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F8FC] dark:bg-[#0B1120] text-[#101828] dark:text-white">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
            <h1 className="text-xl font-display font-bold">Something went wrong</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Your saved typing progress is safe in your browser. Reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#7657F6] text-white text-sm font-semibold"
            >
              Reload TypeNova
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppRouter() {
  const { activeRoute } = useTypingStore();

  switch (activeRoute) {
    case 'dashboard':
      return <DashboardPage />;
    case 'learn':
      return <LearnPage />;
    case 'test':
      return <TypingTestPage />;
    case 'practice':
      return <PracticePage />;
    case 'games':
      return <GamesPage />;
    case 'challenges':
      return <ChallengesPage />;
    case 'progress':
      return <ProgressPage />;
    case 'achievements':
      return <AchievementsPage />;
    case 'coach':
      return <AiCoachPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <TypingStoreProvider>
        <Layout>
          <AppRouter />
        </Layout>
      </TypingStoreProvider>
    </AppErrorBoundary>
  );
}
