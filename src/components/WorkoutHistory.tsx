import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Dumbbell,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Trash2,
  Trophy,
  Filter,
  Search,
  Plus,
} from 'lucide-react';
import { useWorkout } from '../context/WorkoutContext';
import { WorkoutSession } from '../types/workout';
import { calculateSessionVolume, formatDateSpanish } from '../utils/workoutCalculations';

export const WorkoutHistory: React.FC<{ onStartWorkout: () => void }> = ({ onStartWorkout }) => {
  const { workouts, settings, startFromPreviousSession, deleteWorkout } = useWorkout();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('todos');
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Filtered workouts
  const filteredWorkouts = workouts.filter((session) => {
    const matchesTag = selectedTag === 'todos' || (session.routineTag || '').toLowerCase() === selectedTag.toLowerCase();
    const matchesSearch =
      session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.exercises.some((e) => e.exerciseName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTag && matchesSearch;
  });

  // Extract unique routine tags for filter bar
  const uniqueTags = Array.from(
    new Set(workouts.map((w) => w.routineTag).filter(Boolean))
  ) as string[];

  const toggleExpand = (id: string) => {
    setExpandedSessionId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 pb-32">
      {/* Header and Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Historial de Entrenamientos
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Revisa tus sesiones pasadas, pesos levantados y repite cualquier rutina anterior.
          </p>
        </div>

        <button
          onClick={onStartWorkout}
          className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-500/20 transition-all cursor-pointer w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo Entrenamiento</span>
        </button>
      </div>

      {/* Search and Tag Filter Bar */}
      <div className="mt-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por ejercicio o nombre de sesión..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-9 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Tag Filters */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setSelectedTag('todos')}
            className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors font-medium cursor-pointer ${
              selectedTag === 'todos'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Todos ({workouts.length})
          </button>
          {uniqueTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors font-medium cursor-pointer ${
                selectedTag === tag
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Workout Sessions List */}
      <div className="mt-6 space-y-4">
        {filteredWorkouts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-400">
            <Dumbbell className="h-10 w-10 text-slate-700 mx-auto mb-2" />
            <p className="text-sm font-semibold text-white">No se encontraron sesiones registradas</p>
            <p className="text-xs text-slate-500 mt-1">Prueba cambiando los filtros o registra tu primer entrenamiento.</p>
          </div>
        ) : (
          filteredWorkouts.map((session) => {
            const volume = calculateSessionVolume(session);
            const totalSets = session.exercises.reduce(
              (acc, e) => acc + e.sets.filter((s) => s.completed).length,
              0
            );
            const isExpanded = expandedSessionId === session.id;

            return (
              <div
                key={session.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden transition-all hover:border-slate-700"
              >
                {/* Session Card Summary Header */}
                <div className="p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white">{session.title}</h3>
                      {session.routineTag && (
                        <span className="text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          {session.routineTag}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                      <span className="flex items-center gap-1 font-mono text-slate-300">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                        {formatDateSpanish(session.date)}
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        {session.durationMinutes ? `${session.durationMinutes} min` : session.startTime}
                      </span>
                    </div>
                  </div>

                  {/* Volume and Sets Stats */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-slate-800/60 pt-3 sm:border-t-0 sm:pt-0">
                    <div>
                      <div className="text-[10px] text-slate-500 font-medium">Volumen Total</div>
                      <div className="font-mono text-sm font-bold text-white tabular-nums">
                        {Math.round(volume).toLocaleString('es-ES')}{' '}
                        <span className="text-xs text-slate-400 font-sans">{settings.weightUnit}</span>
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] text-slate-500 font-medium">Series / Ejerc.</div>
                      <div className="font-mono text-sm font-bold text-white tabular-nums">
                        {totalSets} / {session.exercises.length}
                      </div>
                    </div>

                    {/* Quick action buttons */}
                    <div className="flex items-center gap-1.5 ml-2">
                      <button
                        onClick={() => startFromPreviousSession(session)}
                        className="flex items-center gap-1 rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-amber-400 hover:bg-amber-500 hover:text-slate-950 transition-colors"
                        title="Cargar esta misma rutina en un nuevo entrenamiento"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Repetir</span>
                      </button>

                      <button
                        onClick={() => toggleExpand(session.id)}
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800/60"
                        title={isExpanded ? 'Contraer detalles' : 'Ver ejercicios'}
                      >
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>

                      {confirmDeleteId === session.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              deleteWorkout(session.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 rounded-lg bg-red-600 text-[11px] font-bold text-white hover:bg-red-500 cursor-pointer"
                          >
                            Borrar
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-lg bg-slate-800 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(session.id)}
                          className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar sesión"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Exercises preview pills */}
                <div className="px-4 pb-3 flex flex-wrap gap-1.5 text-xs">
                  {session.exercises.map((ex, idx) => (
                    <span
                      key={idx}
                      className="rounded bg-slate-950/80 px-2 py-0.5 text-slate-300 border border-slate-800 text-[11px]"
                    >
                      {ex.exerciseName} ({ex.sets.filter((s) => s.completed).length} series)
                    </span>
                  ))}
                </div>

                {/* Expanded Detailed Sets Breakdown */}
                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/40 p-4 sm:p-5 space-y-4 animate-in fade-in">
                    {session.exercises.map((ex, exIdx) => (
                      <div key={ex.id || exIdx} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-white">
                          <span className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                            {ex.exerciseName}
                          </span>
                          <span className="text-slate-400 capitalize">{ex.muscleGroup}</span>
                        </div>

                        {/* Sets mini table */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                          {ex.sets.map((set, sIdx) => (
                            <div
                              key={set.id || sIdx}
                              className={`p-2 rounded-lg border text-center font-mono text-xs ${
                                set.completed
                                  ? 'border-slate-800 bg-slate-900/80 text-white'
                                  : 'border-slate-800/40 bg-slate-950/50 text-slate-600 line-through'
                              }`}
                            >
                              <div className="text-[10px] text-slate-500">
                                S{set.setNumber} {set.setType !== 'normal' && `· ${set.setType}`}
                              </div>
                              <div className="font-bold mt-0.5">
                                {set.weight} {settings.weightUnit} × {set.reps}
                              </div>
                              {set.isPersonalRecord && (
                                <div className="mt-0.5 flex items-center justify-center gap-0.5 text-[9px] text-amber-400">
                                  <Trophy className="h-2.5 w-2.5" /> PR
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    {session.notes && (
                      <div className="mt-2 text-xs text-slate-400 italic bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                        Notas: {session.notes}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
