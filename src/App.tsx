/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Dumbbell, TrendingUp, History, BookOpen } from 'lucide-react';
import { WorkoutProvider, useWorkout } from './context/WorkoutContext';
import { Header, NavTab } from './components/Header';
import { WorkoutLogger } from './components/WorkoutLogger';
import { WeeklyAnalytics } from './components/WeeklyAnalytics';
import { WorkoutHistory } from './components/WorkoutHistory';
import { ExerciseLibrary } from './components/ExerciseLibrary';
import { RestTimerFloating } from './components/RestTimerFloating';
import { BackupModal } from './components/BackupModal';

const AppContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavTab>('logger');
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const { activeWorkout } = useWorkout();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Bar */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onOpenBackup={() => setIsBackupOpen(true)}
      />

      {/* Main View Area */}
      <main className="flex-1">
        {currentTab === 'logger' && (
          <WorkoutLogger onNavigateToAnalytics={() => setCurrentTab('analytics')} />
        )}

        {currentTab === 'analytics' && <WeeklyAnalytics />}

        {currentTab === 'history' && (
          <WorkoutHistory onStartWorkout={() => setCurrentTab('logger')} />
        )}

        {currentTab === 'exercises' && <ExerciseLibrary />}
      </main>

      {/* Floating Rest Timer */}
      <RestTimerFloating />

      {/* Settings & Backup Modal */}
      <BackupModal isOpen={isBackupOpen} onClose={() => setIsBackupOpen(false)} />

      {/* Mobile Fixed Bottom Tab Bar (thumb-zone ergonomics) */}
      <nav aria-label="Navegación móvil" className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-slate-800 bg-slate-950/95 backdrop-blur-md px-2 py-2">
        <div className="grid grid-cols-4 items-center gap-1">
          <button
            onClick={() => setCurrentTab('logger')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all cursor-pointer ${
              currentTab === 'logger'
                ? 'text-amber-400 font-bold bg-amber-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <Dumbbell className="h-5 w-5" />
              {activeWorkout && (
                <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
              )}
            </div>
            <span className="text-[10px] mt-1 tracking-tight">Entrenar</span>
          </button>

          <button
            onClick={() => setCurrentTab('analytics')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all cursor-pointer ${
              currentTab === 'analytics'
                ? 'text-amber-400 font-bold bg-amber-500/10'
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
                ? 'text-amber-400 font-bold bg-amber-500/10'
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
                ? 'text-amber-400 font-bold bg-amber-500/10'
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
            VigorLog · Registro de series, repeticiones, peso y progreso semanal
          </div>
          <div className="text-slate-400">
            Datos guardados localmente en tu navegador
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <WorkoutProvider>
      <AppContent />
    </WorkoutProvider>
  );
}
