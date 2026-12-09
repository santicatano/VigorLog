import React, { useState } from 'react';
import {
  Search,
  Plus,
  Trophy,
  Dumbbell,
  Clock,
  Layers,
  TrendingUp,
  X,
  Sparkles,
} from 'lucide-react';
import { useWorkout } from '../context/WorkoutContext';
import { Exercise, MuscleGroup } from '../types/workout';

export const ExerciseLibrary: React.FC = () => {
  const { exercises, settings, personalRecords, workouts, addCustomExercise } = useWorkout();

  const [search, setSearch] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<string>('todos');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  // New exercise form modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newMuscle, setNewMuscle] = useState<MuscleGroup>('pecho');
  const [newEquipment, setNewEquipment] = useState<Exercise['equipment']>('barra');
  const [newRest, setNewRest] = useState<number>(90);

  // Filter exercises
  const filtered = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase());
    const matchesMuscle = selectedMuscle === 'todos' || ex.muscleGroup === selectedMuscle;
    return matchesSearch && matchesMuscle;
  });

  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = addCustomExercise({
      name: newName.trim(),
      muscleGroup: newMuscle,
      equipment: newEquipment,
      defaultRestSeconds: newRest,
    });
    setNewName('');
    setIsModalOpen(false);
    setSelectedExercise(created);
  };

  // Find exercise workout logs
  const exerciseLogs = selectedExercise
    ? workouts
        .filter((w) => w.exercises.some((e) => e.exerciseId === selectedExercise.id))
        .map((w) => {
          const exData = w.exercises.find((e) => e.exerciseId === selectedExercise.id)!;
          return {
            date: w.date,
            title: w.title,
            sets: exData.sets.filter((s) => s.completed),
          };
        })
    : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 pb-32">
      {/* Header and Add Button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Biblioteca de Ejercicios
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Explora ejercicios por grupo muscular, consulta tus marcas históricas y crea nuevos.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-500/20 transition-all cursor-pointer w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo Ejercicio</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="mt-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre (ej. Sentadilla, Press, Dominadas)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-9 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Muscle group tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
          {['todos', 'pecho', 'espalda', 'piernas', 'hombros', 'brazos', 'core'].map((mg) => (
            <button
              key={mg}
              onClick={() => setSelectedMuscle(mg)}
              className={`px-3 py-2 rounded-xl capitalize whitespace-nowrap transition-colors font-medium cursor-pointer ${
                selectedMuscle === mg
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {mg}
            </button>
          ))}
        </div>
      </div>

      {/* Exercises Grid */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((ex) => {
          const pr = personalRecords[ex.id];

          return (
            <div
              key={ex.id}
              onClick={() => setSelectedExercise(ex)}
              className="flex flex-col justify-between p-4 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-amber-500/50 hover:bg-slate-900 transition-all cursor-pointer group"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-400 capitalize">
                    {ex.muscleGroup}
                  </span>
                  <span className="text-slate-500 text-[11px] capitalize">
                    {ex.equipment.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="mt-1.5 text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                  {ex.name}
                </h3>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                {pr && pr.maxWeight > 0 ? (
                  <span className="flex items-center gap-1 font-mono text-amber-400 font-bold">
                    <Trophy className="h-3 w-3" /> PR: {pr.maxWeight} {settings.weightUnit}
                  </span>
                ) : (
                  <span className="text-slate-600">Sin registros</span>
                )}
                <span className="text-[11px] text-slate-500 font-mono">
                  {ex.defaultRestSeconds}s descanso
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Exercise Detail Modal */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  {selectedExercise.muscleGroup} · {selectedExercise.equipment.replace('_', ' ')}
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">{selectedExercise.name}</h3>
              </div>
              <button
                onClick={() => setSelectedExercise(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 flex-1 overflow-y-auto space-y-5">
              {/* Stats overview */}
              {(() => {
                const pr = personalRecords[selectedExercise.id];
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80">
                      <div className="text-[11px] text-slate-400">Peso Máximo</div>
                      <div className="font-mono text-xl font-bold text-amber-400 mt-1">
                        {pr?.maxWeight || 0} {settings.weightUnit}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {pr?.maxWeightReps ? `con ${pr.maxWeightReps} reps` : 'Sin datos'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80">
                      <div className="text-[11px] text-slate-400">1RM Estimado</div>
                      <div className="font-mono text-xl font-bold text-emerald-400 mt-1">
                        {pr?.maxEstimated1RM || 0} {settings.weightUnit}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">Fórmula Epley</div>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80 col-span-2 sm:col-span-1">
                      <div className="text-[11px] text-slate-400">Sesiones Realizadas</div>
                      <div className="font-mono text-xl font-bold text-white mt-1">
                        {exerciseLogs.length}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">frecuencia histórica</div>
                    </div>
                  </div>
                );
              })()}

              {/* History logs for this exercise */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Historial de Rendimiento
                </h4>

                {exerciseLogs.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-500 bg-slate-950/50 rounded-xl border border-slate-800">
                    Aún no has registrado series con este ejercicio.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {exerciseLogs.map((log, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl border border-slate-800 bg-slate-950/60 flex items-center justify-between"
                      >
                        <div>
                          <div className="text-xs font-bold text-white">{log.title}</div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">{log.date}</div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          {log.sets.map((s, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300"
                            >
                              {s.weight}k × {s.reps}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create New Exercise Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Nuevo Ejercicio</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExercise} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nombre del Ejercicio
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Press Militar con Mancuernas..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Grupo Muscular
                  </label>
                  <select
                    value={newMuscle}
                    onChange={(e) => setNewMuscle(e.target.value as MuscleGroup)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="pecho">Pecho</option>
                    <option value="espalda">Espalda</option>
                    <option value="piernas">Piernas</option>
                    <option value="hombros">Hombros</option>
                    <option value="brazos">Brazos</option>
                    <option value="core">Core</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Equipamiento
                  </label>
                  <select
                    value={newEquipment}
                    onChange={(e) => setNewEquipment(e.target.value as Exercise['equipment'])}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="barra">Barra</option>
                    <option value="mancuerna">Mancuerna</option>
                    <option value="polea">Polea</option>
                    <option value="maquina">Máquina</option>
                    <option value="peso_corporal">Peso Corporal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Descanso Sugerido (segundos)
                </label>
                <input
                  type="number"
                  min="15"
                  step="15"
                  value={newRest}
                  onChange={(e) => setNewRest(parseInt(e.target.value, 10) || 60)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  Crear Ejercicio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
