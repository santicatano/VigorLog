import React from 'react';
import { Dumbbell, TrendingUp, History, BookOpen, Clock, Settings2 } from 'lucide-react';
import { useWorkout } from '../context/WorkoutContext';

export type NavTab = 'logger' | 'analytics' | 'history' | 'exercises';

interface HeaderProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenBackup: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, onSelectTab, onOpenBackup }) => {
  const { settings, setWeightUnit, activeWorkout, restTimer } = useWorkout();

  const formatTimerSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/20 font-bold">
            <Dumbbell className="h-5 w-5" />
          </div>
          <button
            onClick={() => onSelectTab('logger')}
            className="text-left group cursor-pointer focus:outline-none"
          >
            <span className="text-lg font-bold tracking-tight text-white group-hover:text-amber-400 transition-colors">
              VigorLog
            </span>
          </button>

          {activeWorkout && (
            <div className="hidden md:flex items-center gap-1.5 pl-3 border-l border-slate-800 text-xs text-amber-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <span className="truncate max-w-[140px] font-medium">{activeWorkout.title}</span>
            </div>
          )}
        </div>

        {/* Zone 2: Clean 4 Nav Links (Single-line controls) */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => onSelectTab('logger')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
              currentTab === 'logger'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Dumbbell className="h-3.5 w-3.5" />
            <span>Entrenar</span>
            {activeWorkout && currentTab !== 'logger' && (
              <span className="ml-1 h-1.5 w-1.5 rounded-full bg-amber-400" />
            )}
          </button>

          <button
            onClick={() => onSelectTab('analytics')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
              currentTab === 'analytics'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Progreso Semanal</span>
          </button>

          <button
            onClick={() => onSelectTab('history')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
              currentTab === 'history'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            <span>Historial</span>
          </button>

          <button
            onClick={() => onSelectTab('exercises')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
              currentTab === 'exercises'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Biblioteca</span>
          </button>
        </nav>

        {/* Zone 3: Actions (Rest timer indicator, unit toggle, settings) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Rest Timer Pill indicator */}
          {restTimer.isActive && (
            <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-2.5 py-1 rounded-md text-xs font-mono font-medium">
              <Clock className="h-3.5 w-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
              <span className="tabular-nums font-bold">{formatTimerSeconds(restTimer.remainingSeconds)}</span>
            </div>
          )}

          {/* Unit Toggle kg/lb */}
          <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-xs font-medium">
            <button
              onClick={() => setWeightUnit('kg')}
              className={`px-2 py-1 rounded transition-colors ${
                settings.weightUnit === 'kg'
                  ? 'bg-slate-800 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              KG
            </button>
            <button
              onClick={() => setWeightUnit('lb')}
              className={`px-2 py-1 rounded transition-colors ${
                settings.weightUnit === 'lb'
                  ? 'bg-slate-800 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              LB
            </button>
          </div>

          {/* Settings & Backup Modal Trigger */}
          <button
            onClick={onOpenBackup}
            title="Datos y Ajustes"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Settings2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
