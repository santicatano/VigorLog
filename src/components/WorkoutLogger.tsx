import React, { useState } from 'react';
import {
  Plus,
  Play,
  Check,
  Trash2,
  Trophy,
  Dumbbell,
  Sparkles,
  Calendar,
  X,
  Search,
  ChevronDown,
  Layers,
  ArrowRight,
  Flame,
  Cloud,
  CloudUpload,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWorkout } from '../context/WorkoutContext';
import { ROUTINE_TEMPLATES } from '../data/defaultExercises';
import { Exercise, MuscleGroup, SetType, WorkoutExercise, WorkoutSet } from '../types/workout';
import { calculateEstimated1RM, calculateExerciseVolume, calculateSessionVolume } from '../utils/workoutCalculations';
import { CreatineQuickCard } from './CreatineTracker';

export const WorkoutLogger: React.FC<{
  onNavigateToAnalytics: () => void;
  onNavigateToCreatine: () => void;
}> = ({ onNavigateToAnalytics, onNavigateToCreatine }) => {
  const { user, authReady, authLoading, signInWithGoogle } = useAuth();
  const {
    activeWorkout,
    exercises,
    settings,
    personalRecords,
    localPendingMigrationCount,
    migrateLocalWorkoutsToCloud,
    startNewWorkout,
    startFromTemplate,
    updateActiveWorkout,
    finishActiveWorkout,
    discardActiveWorkout,
    addExerciseToActive,
    removeExerciseFromActive,
    addSetToExercise,
    removeSetFromExercise,
    updateSet,
    completeSet,
    addCustomExercise,
  } = useWorkout();

  const [isExercisePickerOpen, setIsExercisePickerOpen] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [selectedMuscleFilter, setSelectedMuscleFilter] = useState<string>('todos');
  const [isCreatingCustom, setIsCreatingCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customMuscle, setCustomMuscle] = useState<MuscleGroup>('pecho');
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [migrating, setMigrating] = useState(false);

  // Filter exercises for picker
  const filteredExercises = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(exerciseSearch.toLowerCase());
    const matchesMuscle = selectedMuscleFilter === 'todos' || ex.muscleGroup === selectedMuscleFilter;
    return matchesSearch && matchesMuscle;
  });

  const handleCreateCustomExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const created = addCustomExercise({
      name: customName.trim(),
      muscleGroup: customMuscle,
      equipment: 'barra',
      defaultRestSeconds: 90,
    });
    addExerciseToActive(created);
    setCustomName('');
    setIsCreatingCustom(false);
    setIsExercisePickerOpen(false);
  };

  // If no active workout, display clean Start Workout Dashboard
  if (!activeWorkout) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 pb-28">
        {/* Cloud Sync Status / Migration Callout */}
        {authReady && !user && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <Cloud className="h-5 w-5 shrink-0 text-teal-400" />
              <p className="text-xs sm:text-sm text-slate-300">
                Conecta tu cuenta de Google para sincronizar automáticamente tus entrenamientos entre tu celular y computadora.
              </p>
            </div>
            <button
              onClick={() => void signInWithGoogle()}
              disabled={authLoading}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{authLoading ? 'Conectando...' : 'Sincronizar con Google'}</span>
            </button>
          </div>
        )}

        {authReady && user && localPendingMigrationCount > 0 && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-teal-500/30 bg-teal-500/10 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <CloudUpload className="h-5 w-5 shrink-0 text-teal-400" />
              <p className="text-xs sm:text-sm text-teal-200">
                Tienes {localPendingMigrationCount} entrenamiento(s) guardado(s) localmente en este dispositivo. ¿Quieres subirlos a tu cuenta en la nube?
              </p>
            </div>
            <button
              onClick={async () => {
                setMigrating(true);
                await migrateLocalWorkoutsToCloud();
                setMigrating(false);
              }}
              disabled={migrating}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-teal-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CloudUpload className="h-3.5 w-3.5" />
              <span>{migrating ? 'Subiendo...' : 'Subir a la nube'}</span>
            </button>
          </div>
        )}

        {/* Welcome Banner */}
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 sm:p-8">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Registro de Entrenamiento
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-400">
              Registra tus series, pesos y repeticiones en tiempo real. Analiza la sobrecarga progresiva y rompe tus récords personales.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => startNewWorkout('Entrenamiento del Día', 'General')}
                className="flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-teal-400 shadow-lg shadow-teal-500/20 transition-all cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Iniciar Entrenamiento Vacío</span>
              </button>

              <button
                onClick={() => setIsTemplateModalOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Layers className="h-4 w-4 text-teal-400" />
                <span>Usar Plantilla Rápida</span>
              </button>
            </div>
          </div>
        </div>

        {/* Daily Creatine Quick Check-In Card */}
        <CreatineQuickCard onOpenFullTracker={onNavigateToCreatine} />

        {/* Quick Launch Routine Templates */}
        <div className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white tracking-tight">Plantillas Populares Listas</h2>
            <span className="text-xs text-slate-400">Toca una para comenzar de inmediato</span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ROUTINE_TEMPLATES.map((tmpl) => (
              <div
                key={tmpl.id}
                onClick={() => startFromTemplate(tmpl)}
                className="group relative flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-5 hover:border-teal-500/50 hover:bg-slate-900 transition-all cursor-pointer"
              >
                <div>
                  <div className="text-xs font-semibold text-teal-400 tracking-wide uppercase">
                    {tmpl.category}
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-white group-hover:text-teal-300 transition-colors">
                    {tmpl.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-400 line-clamp-2">
                    {tmpl.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span>{tmpl.exercises.length} ejercicios</span>
                  <span className="flex items-center gap-1 font-medium text-teal-400 group-hover:translate-x-1 transition-transform">
                    Comenzar <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Templates Modal */}
        {isTemplateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-lg font-bold text-white">Elegir Plantilla de Rutina</h3>
                <button
                  onClick={() => setIsTemplateModalOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                {ROUTINE_TEMPLATES.map((tmpl) => (
                  <div
                    key={tmpl.id}
                    onClick={() => {
                      startFromTemplate(tmpl);
                      setIsTemplateModalOpen(false);
                    }}
                    className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-teal-500/60 hover:bg-slate-800/50 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-white">{tmpl.title}</div>
                      <span className="text-xs text-teal-400 font-medium">{tmpl.category}</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-400">{tmpl.description}</div>
                    <div className="mt-2 text-xs text-slate-500 flex flex-wrap gap-1.5">
                      {tmpl.exercises.map((e, idx) => (
                        <span key={idx} className="bg-slate-900 px-2 py-0.5 rounded text-slate-300">
                          {e.exerciseName}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Active workout view
  const totalVolume = calculateSessionVolume(activeWorkout);
  const completedSetsCount = activeWorkout.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );
  const totalSetsCount = activeWorkout.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 pb-32">
      {/* Session Header Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-6 shadow-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <input
              type="text"
              value={activeWorkout.title}
              onChange={(e) => updateActiveWorkout({ ...activeWorkout, title: e.target.value })}
              className="w-full bg-transparent text-xl sm:text-2xl font-extrabold text-white focus:outline-none focus:border-b focus:border-teal-500"
              placeholder="Nombre del entrenamiento..."
            />
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1 font-mono">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                {activeWorkout.date} · Inicio: {activeWorkout.startTime}
              </span>
              <span>·</span>
              <span className="font-semibold text-teal-400">
                {activeWorkout.routineTag || 'General'}
              </span>
            </div>
          </div>

          {/* Quick Session Stats */}
          <div className="flex items-center gap-3 sm:gap-6 border-t border-slate-800/80 pt-3 sm:border-t-0 sm:pt-0">
            <div>
              <div className="text-[11px] font-medium text-slate-400">Volumen Total</div>
              <div className="font-mono text-lg font-bold text-white tabular-nums">
                {Math.round(totalVolume).toLocaleString('es-ES')}{' '}
                <span className="text-xs text-slate-400 font-sans">{settings.weightUnit}</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400">Series Listas</div>
              <div className="font-mono text-lg font-bold text-white tabular-nums">
                <span className="text-emerald-400">{completedSetsCount}</span> / {totalSetsCount}
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsExercisePickerOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400 shadow-md shadow-teal-500/20 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Agregar Ejercicio</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={discardActiveWorkout}
              className="rounded-xl border border-slate-800 px-3 py-2 text-xs font-semibold text-slate-400 hover:bg-red-500/10 hover:border-red-500/40 hover:text-red-400 transition-colors cursor-pointer"
            >
              Descartar
            </button>
            <button
              onClick={() => {
                finishActiveWorkout();
                onNavigateToAnalytics();
              }}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Terminar Sesión</span>
            </button>
          </div>
        </div>
      </div>

      {/* Exercises List */}
      <div className="mt-6 space-y-6">
        {activeWorkout.exercises.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 p-12 text-center">
            <Dumbbell className="h-12 w-12 text-slate-700 mb-3" />
            <h3 className="text-base font-bold text-white">No hay ejercicios aún</h3>
            <p className="mt-1 text-xs text-slate-400 max-w-xs">
              Haz clic en "Agregar Ejercicio" para añadir tu primer ejercicio y comenzar a registrar series.
            </p>
            <button
              onClick={() => setIsExercisePickerOpen(true)}
              className="mt-4 flex items-center gap-1.5 rounded-lg bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Seleccionar Ejercicio</span>
            </button>
          </div>
        ) : (
          activeWorkout.exercises.map((workoutEx, exIndex) => {
            const exVolume = calculateExerciseVolume(workoutEx);
            const pr = personalRecords[workoutEx.exerciseId];

            return (
              <div
                key={workoutEx.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden transition-all"
              >
                {/* Exercise Header */}
                <div className="flex flex-col gap-2 border-b border-slate-800/80 bg-slate-900/90 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800 text-xs font-mono font-bold text-teal-400">
                      {exIndex + 1}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight">
                        {workoutEx.exerciseName}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="capitalize">{workoutEx.muscleGroup}</span>
                        {pr && pr.maxWeight > 0 && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-1 text-teal-400 font-medium">
                              <Trophy className="h-3 w-3" /> PR: {pr.maxWeight} {settings.weightUnit} (1RM: {pr.maxEstimated1RM} {settings.weightUnit})
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t border-slate-800/60 sm:border-t-0">
                    <div className="text-xs text-slate-400 font-mono">
                      Vol: <span className="font-bold text-white tabular-nums">{Math.round(exVolume)}</span> {settings.weightUnit}
                    </div>
                    <button
                      onClick={() => removeExerciseFromActive(workoutEx.id)}
                      className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg transition-colors"
                      title="Eliminar ejercicio"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Sets Table */}
                <div className="p-3 sm:p-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        <th className="pb-2.5 pl-2 w-10 text-center">Set</th>
                        <th className="pb-2.5 w-24">Tipo</th>
                        <th className="pb-2.5 w-28 text-center">{settings.weightUnit.toUpperCase()}</th>
                        <th className="pb-2.5 w-24 text-center">Reps</th>
                        <th className="pb-2.5 hidden sm:table-cell text-right w-24">1RM Est.</th>
                        <th className="pb-2.5 pr-2 w-16 text-center">Listo</th>
                        <th className="pb-2.5 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {workoutEx.sets.map((set) => {
                        const est1RM = calculateEstimated1RM(set.weight, set.reps);

                        return (
                          <tr
                            key={set.id}
                            className={`transition-colors ${
                              set.completed ? 'bg-emerald-950/20' : 'hover:bg-slate-800/30'
                            }`}
                          >
                            {/* Set Number */}
                            <td className="py-2.5 pl-2 text-center font-mono font-bold text-slate-400">
                              {set.setNumber}
                            </td>

                            {/* Set Type */}
                            <td className="py-2.5">
                              <select
                                value={set.setType}
                                onChange={(e) =>
                                  updateSet(workoutEx.id, set.id, {
                                    setType: e.target.value as SetType,
                                  })
                                }
                                className="bg-slate-800 text-slate-300 rounded px-2 py-1 text-xs border border-slate-700/80 focus:outline-none focus:border-teal-500"
                              >
                                <option value="normal">Normal</option>
                                <option value="warmup">Calent.</option>
                                <option value="failure">Fallo</option>
                                <option value="dropset">Drop</option>
                              </select>
                            </td>

                            {/* Weight */}
                            <td className="py-2.5">
                              <div className="flex items-center justify-center gap-1">
                                <input
                                  type="number"
                                  step="0.5"
                                  min="0"
                                  value={set.weight || ''}
                                  onChange={(e) =>
                                    updateSet(workoutEx.id, set.id, {
                                      weight: parseFloat(e.target.value) || 0,
                                    })
                                  }
                                  className="w-18 bg-slate-950 border border-slate-700 text-center font-mono font-bold text-white rounded px-2 py-1 text-sm tabular-nums focus:outline-none focus:border-teal-500"
                                  placeholder="0"
                                />
                              </div>
                            </td>

                            {/* Reps */}
                            <td className="py-2.5">
                              <div className="flex items-center justify-center gap-1">
                                <input
                                  type="number"
                                  step="1"
                                  min="0"
                                  value={set.reps || ''}
                                  onChange={(e) =>
                                    updateSet(workoutEx.id, set.id, {
                                      reps: parseInt(e.target.value, 10) || 0,
                                    })
                                  }
                                  className="w-16 bg-slate-950 border border-slate-700 text-center font-mono font-bold text-white rounded px-2 py-1 text-sm tabular-nums focus:outline-none focus:border-teal-500"
                                  placeholder="0"
                                />
                              </div>
                            </td>

                            {/* 1RM Est */}
                            <td className="py-2.5 hidden sm:table-cell text-right font-mono tabular-nums text-slate-400">
                              {est1RM > 0 ? (
                                <span className="text-slate-300 font-semibold">{est1RM}</span>
                              ) : (
                                '-'
                              )}
                            </td>

                            {/* Completed Checkbox */}
                            <td className="py-2.5 pr-2 text-center">
                              <button
                                onClick={() => completeSet(workoutEx.id, set.id)}
                                className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg border transition-all cursor-pointer ${
                                  set.completed
                                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                                    : 'border-slate-700 bg-slate-800 text-slate-500 hover:border-slate-500 hover:text-white'
                                }`}
                                title={set.completed ? 'Marcar incompleto' : 'Completar serie'}
                              >
                                <Check className="h-4 w-4 stroke-[2.5]" />
                              </button>
                            </td>

                            {/* Delete Set */}
                            <td className="py-2.5 text-center">
                              <button
                                onClick={() => removeSetFromExercise(workoutEx.id, set.id)}
                                className="text-slate-600 hover:text-red-400 p-1 transition-colors"
                                title="Eliminar serie"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {/* Add set button */}
                  <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-800/60">
                    <button
                      onClick={() => addSetToExercise(workoutEx.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-800/60 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5 text-teal-400" />
                      <span>Agregar Serie</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Exercise Picker Modal */}
      {isExercisePickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="flex flex-col w-full max-w-xl max-h-[85vh] rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Seleccionar Ejercicio</h3>
              <button
                onClick={() => {
                  setIsExercisePickerOpen(false);
                  setIsCreatingCustom(false);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search and Filters */}
            <div className="p-4 border-b border-slate-800 space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar ejercicio (ej. Banca, Sentadilla...)"
                  value={exerciseSearch}
                  onChange={(e) => setExerciseSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              {/* Muscle filter buttons */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
                {['todos', 'pecho', 'espalda', 'piernas', 'hombros', 'brazos', 'core'].map((mg) => (
                  <button
                    key={mg}
                    onClick={() => setSelectedMuscleFilter(mg)}
                    className={`px-3 py-1 rounded-lg capitalize whitespace-nowrap transition-colors font-medium cursor-pointer ${
                      selectedMuscleFilter === mg
                        ? 'bg-teal-500 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {mg}
                  </button>
                ))}
              </div>
            </div>

            {/* Exercise List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filteredExercises.map((ex) => (
                <div
                  key={ex.id}
                  onClick={() => {
                    addExerciseToActive(ex);
                    setIsExercisePickerOpen(false);
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-800/80 bg-slate-950/40 hover:border-teal-500/50 hover:bg-slate-800/50 transition-all cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-bold text-white">{ex.name}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                      <span className="capitalize">{ex.muscleGroup}</span>
                      <span>·</span>
                      <span className="capitalize">{ex.equipment.replace('_', ' ')}</span>
                      <span>·</span>
                      <span>Descanso {ex.defaultRestSeconds}s</span>
                    </div>
                  </div>
                  <button className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-teal-400 hover:bg-teal-500 hover:text-slate-950 transition-colors">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              ))}

              {filteredExercises.length === 0 && !isCreatingCustom && (
                <div className="py-8 text-center text-slate-400">
                  <p className="text-sm">No se encontraron ejercicios con ese filtro.</p>
                  <button
                    onClick={() => {
                      setIsCreatingCustom(true);
                      setCustomName(exerciseSearch);
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-3 py-1.5 text-xs font-bold text-slate-950"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Crear ejercicio personalizado</span>
                  </button>
                </div>
              )}

              {/* Form to create custom exercise */}
              {isCreatingCustom ? (
                <form
                  onSubmit={handleCreateCustomExercise}
                  className="mt-4 p-4 rounded-xl border border-teal-500/40 bg-slate-950/80 space-y-3"
                >
                  <div className="text-xs font-bold text-teal-400 uppercase tracking-wide">
                    Crear Ejercicio Nuevo
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Nombre</label>
                    <input
                      type="text"
                      required
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="Nombre del ejercicio..."
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Grupo Muscular</label>
                    <select
                      value={customMuscle}
                      onChange={(e) => setCustomMuscle(e.target.value as MuscleGroup)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white focus:outline-none focus:border-teal-500"
                    >
                      <option value="pecho">Pecho</option>
                      <option value="espalda">Espalda</option>
                      <option value="piernas">Piernas</option>
                      <option value="hombros">Hombros</option>
                      <option value="brazos">Brazos</option>
                      <option value="core">Core</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsCreatingCustom(false)}
                      className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-bold bg-teal-500 text-slate-950 rounded-lg hover:bg-teal-400"
                    >
                      Guardar y Añadir
                    </button>
                  </div>
                </form>
              ) : (
                <div className="pt-2 text-center">
                  <button
                    onClick={() => setIsCreatingCustom(true)}
                    className="text-xs text-slate-400 hover:text-teal-400 transition-colors"
                  >
                    + Crear ejercicio personalizado
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
