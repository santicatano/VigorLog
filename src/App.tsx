/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Dumbbell, TrendingUp, History, BookOpen, AlertCircle, X, Droplets } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WorkoutProvider, useWorkout } from './context/WorkoutContext';
import { Header, NavTab } from './components/Header';
import { WorkoutLogger } from './components/WorkoutLogger';
import { CreatineTrackerView } from './components/CreatineTracker';
import { WeeklyAnalytics } from './components/WeeklyAnalytics';
import { WorkoutHistory } from './components/WorkoutHistory';
import { ExerciseLibrary } from './components/ExerciseLibrary';
import { RestTimerFloating } from './components/RestTimerFloating';
import { BackupModal } from './components/BackupModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/PWAInstallButton';

const AppContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavTab>('logger');
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const { user, authError, clearAuthError } = useAuth();
  const { activeWorkout, syncError, clearSyncError } = useWorkout();

  useEffect(() => {
    registerSW({ immediate: true });
  }, []);

  const bannerError = syncError || authError;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-teal-500/30 selection:text-teal-200">
      {/* Top Bar */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onOpenBackup={() => setIsBackupOpen(true)}
      />

      {bannerError && (
        <div className="mx-auto w-full max-w-5xl px-4 pt-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
              <span>{bannerError}</span>
            </div>
            <button
              onClick={() => {
                clearSyncError();
                clearAuthError();
              }}
              className="p-1 text-red-300 hover:text-white cursor-pointer"
              aria-label="Cerrar alerta"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main View Area */}
      <main className="flex-1">
        {currentTab === 'logger' && (
          <WorkoutLogger
            onNavigateToAnalytics={() => setCurrentTab('analytics')}
            onNavigateToCreatine={() => setCurrentTab('creatine')}
          />
        )}

        {currentTab === 'creatine' && <CreatineTrackerView />}

        {currentTab === 'analytics' && <WeeklyAnalytics />}

        {currentTab === 'history' && (
          <WorkoutHistory onStartWorkout={() => setCurrentTab('logger')} />
        )}

        {currentTab === 'exercises' && <ExerciseLibrary />}
      </main>

      {/* Floating Rest Timer & Offline Indicator */}
      <RestTimerFloating />
      <OfflineIndicator />

      {/* Settings & Backup Modal */}
      <BackupModal isOpen={isBackupOpen} onClose={() => setIsBackupOpen(false)} />

      {/* Mobile Fixed Bottom Tab Bar (thumb-zone ergonomics) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-slate-800 bg-slate-950/95 backdrop-blur-md px-1.5 py-2"
      >
        <div className="grid grid-cols-5 items-center gap-1">
          <button
            onClick={() => setCurrentTab('logger')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all cursor-pointer ${
              currentTab === 'logger'
                ? 'text-teal-400 font-bold bg-teal-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <Dumbbell className="h-5 w-5" />
              {activeWorkout && (
                <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
              )}
            </div>
            <span className="text-[10px] mt-1 tracking-tight">Entrenar</span>
          </button>

          <button
            onClick={() => setCurrentTab('creatine')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all cursor-pointer ${
              currentTab === 'creatine'
                ? 'text-teal-400 font-bold bg-teal-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Droplets className="h-5 w-5" />
            <span className="text-[10px] mt-1 tracking-tight">Creatina</span>
          </button>

          <button
            onClick={() => setCurrentTab('analytics')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all cursor-pointer ${
              currentTab === 'analytics'
                ? 'text-teal-400 font-bold bg-teal-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="h-5 w-5" />
            <span className="text-[10px] mt-1 tracking-tight">Progreso</span>
          </button>

          <button
            onClick={() => setCurrentTab('history')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all cursor-pointer ${
              currentTab === 'history'
                ? 'text-teal-400 font-bold bg-teal-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="h-5 w-5" />
            <span className="text-[10px] mt-1 tracking-tight">Historial</span>
          </button>

          <button
            onClick={() => setCurrentTab('exercises')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all cursor-pointer ${
              currentTab === 'exercises'
                ? 'text-teal-400 font-bold bg-teal-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-5 w-5" />
            <span className="text-[10px] mt-1 tracking-tight">Biblioteca</span>
          </button>
        </div>
      </nav>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 flex items-center justify-between">
          <div className="text-slate-400">
            VigorLog · Registro de entrenamiento, creatina y progreso semanal
          </div>
          <div className="text-slate-400">
            {user
              ? 'Sincronizado en la nube con tu cuenta de Google'
              : 'Modo local · Inicia sesión para sincronizar en la nube'}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <WorkoutProvider>
          <AppContent />
        </WorkoutProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
