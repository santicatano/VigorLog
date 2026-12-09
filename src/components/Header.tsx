import React from 'react';
import { Dumbbell, TrendingUp, History, BookOpen, Clock, Settings2, Cloud, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWorkout } from '../context/WorkoutContext';
import { PWAInstallButton } from './PWAInstallButton';

export type NavTab = 'logger' | 'analytics' | 'history' | 'exercises';

interface HeaderProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenBackup: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, onSelectTab, onOpenBackup }) => {
  const { user, authReady, authLoading, signInWithGoogle } = useAuth();
  const { activeWorkout, restTimer, syncStatus } = useWorkout();

  const formatTimerSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  const userInitial =
    user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-2">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/20 font-bold">
            <Dumbbell className="h-5 w-5" />
          </div>
          <button
            onClick={() => onSelectTab('logger')}
            className="text-left group cursor-pointer focus:outline-none whitespace-nowrap shrink-0"
          >
            <span className="text-lg font-bold tracking-tight text-white group-hover:text-amber-400 transition-colors">
              VigorLog
            </span>
          </button>
        </div>

        {/* Zone 2: Clean 4 Nav Links (Single-line controls) */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => onSelectTab('logger')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              currentTab === 'exercises'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Biblioteca</span>
          </button>
        </nav>

        {/* Zone 3: Actions (Rest timer, PWA Install, Account/Login, Settings) */}
        <div className="flex items-center gap-2">
          {restTimer.isActive && (
            <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-2.5 py-1 rounded-md text-xs font-mono font-medium shrink-0">
              <Clock className="h-3.5 w-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
              <span className="tabular-nums font-bold">{formatTimerSeconds(restTimer.remainingSeconds)}</span>
            </div>
          )}

          <PWAInstallButton variant="header" />

          {authReady && (
            user ? (
              <button
                onClick={onOpenBackup}
                title={`Sincronizado con ${user.email || 'Google'}`}
                className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-700 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Perfil'}
                    referrerPolicy="no-referrer"
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-slate-950">
                    {userInitial}
                  </span>
                )}
                <Cloud
                  className={`h-3.5 w-3.5 ${
                    syncStatus === 'synced'
                      ? 'text-emerald-400'
                      : syncStatus === 'syncing'
                        ? 'text-amber-400 animate-pulse'
                        : 'text-red-400'
                  }`}
                />
              </button>
            ) : (
              <button
                onClick={() => void signInWithGoogle()}
                disabled={authLoading}
                className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{authLoading ? 'Entrando...' : 'Entrar'}</span>
              </button>
            )
          )}

          <button
            onClick={onOpenBackup}
            title="Cuenta, Datos y Ajustes"
            aria-label="Cuenta, Datos y Ajustes"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <Settings2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
