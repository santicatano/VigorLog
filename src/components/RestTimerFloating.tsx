import React from 'react';
import { Play, Pause, Plus, Minus, X, Check, Timer } from 'lucide-react';
import { useWorkout } from '../context/WorkoutContext';

export const RestTimerFloating: React.FC = () => {
  const { restTimer, pauseRestTimer, resumeRestTimer, adjustRestTimer, cancelRestTimer } = useWorkout();

  if (!restTimer.isActive) return null;

  const minutes = Math.floor(restTimer.remainingSeconds / 60);
  const seconds = restTimer.remainingSeconds % 60;
  const progressPercent = restTimer.totalSeconds > 0
    ? Math.max(0, Math.min(100, ((restTimer.totalSeconds - restTimer.remainingSeconds) / restTimer.totalSeconds) * 100))
    : 0;

  return (
    <aside
      aria-label="Temporizador de descanso"
      className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 w-[320px] max-w-[calc(100vw-32px)] rounded-xl border border-amber-500/30 bg-slate-900/95 p-3.5 shadow-2xl backdrop-blur-md text-white transition-all animate-in fade-in slide-in-from-bottom-4"
    >
      {/* Top info row */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-1.5 text-amber-400 font-semibold tracking-wide">
          <Timer className="h-3.5 w-3.5" />
          <span>Tiempo de Descanso</span>
        </div>
        <button
          onClick={cancelRestTimer}
          className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
          title="Cerrar temporizador"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {restTimer.exerciseName && (
        <div className="mt-1.5 text-[11px] text-slate-400 truncate">
          {restTimer.exerciseName} {restTimer.setNumber > 0 && `· Serie ${restTimer.setNumber}`}
        </div>
      )}

      {/* Main Countdown Display */}
      <div className="mt-2 flex items-center justify-between">
        <div className="font-mono text-3xl font-extrabold tracking-tight tabular-nums text-white">
          {minutes}:{seconds < 10 ? '0' : ''}{seconds}
        </div>

        {/* Quick controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => adjustRestTimer(-15)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            title="-15 segundos"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => adjustRestTimer(15)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            title="+15 segundos"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={restTimer.isPaused ? resumeRestTimer : pauseRestTimer}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-colors"
            title={restTimer.isPaused ? 'Reanudar' : 'Pausar'}
          >
            {restTimer.isPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
          </button>
          <button
            onClick={cancelRestTimer}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-500 transition-colors"
            title="Listo / Finalizar descanso"
          >
            <Check className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-300 ease-linear"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </aside>
  );
};
