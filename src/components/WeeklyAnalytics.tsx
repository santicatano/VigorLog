import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Award,
  Calendar,
  Flame,
  ArrowUpRight,
  ArrowDownRight,
  Dumbbell,
  Target,
  BarChart3,
  CheckCircle2,
  Trophy,
  Droplets,
} from 'lucide-react';
import { useWorkout } from '../context/WorkoutContext';
import { MuscleGroup } from '../types/workout';
import { groupWorkoutsByWeek, WeekAnalyticsData } from '../utils/workoutCalculations';

export const WeeklyAnalytics: React.FC = () => {
  const { workouts, exercises, creatineLogs, settings, personalRecords } = useWorkout();

  const [selectedRangeWeeks, setSelectedRangeWeeks] = useState<number>(8);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('bench-press');
  const [hoveredWeekIndex, setHoveredWeekIndex] = useState<number | null>(null);
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  // Group workouts into weeks
  const weeklyData: WeekAnalyticsData[] = useMemo(() => {
    return groupWorkoutsByWeek(workouts, selectedRangeWeeks);
  }, [workouts, selectedRangeWeeks]);

  // Current active week (last week in the series)
  const currentWeek = weeklyData[weeklyData.length - 1] || null;
  const previousWeek = weeklyData.length >= 2 ? weeklyData[weeklyData.length - 2] : null;

  // Calculate volume percentage change
  const volumeDeltaPercent = useMemo(() => {
    if (!currentWeek || !previousWeek || previousWeek.totalVolume === 0) return null;
    const diff = currentWeek.totalVolume - previousWeek.totalVolume;
    return Math.round((diff / previousWeek.totalVolume) * 100);
  }, [currentWeek, previousWeek]);

  // Set default exercise if current one doesn't exist
  React.useEffect(() => {
    if (exercises.length > 0 && !exercises.some((e) => e.id === selectedExerciseId)) {
      setSelectedExerciseId(exercises[0].id);
    }
  }, [exercises, selectedExerciseId]);

  // Exercise progression data across weeks
  const exerciseWeeklyProgression = useMemo(() => {
    return weeklyData.map((w) => {
      const stat = w.exerciseStats[selectedExerciseId];
      return {
        weekLabel: w.weekLabel,
        maxWeight: stat ? stat.maxWeight : 0,
        estimated1RM: stat ? stat.estimated1RM : 0,
        totalVolume: stat ? stat.totalVolume : 0,
        setsCount: stat ? stat.setsCount : 0,
      };
    });
  }, [weeklyData, selectedExerciseId]);

  // Find max values for chart scalers
  const maxWeeklyVolume = useMemo(() => {
    const max = Math.max(...weeklyData.map((w) => w.totalVolume), 100);
    return Math.ceil(max * 1.15); // headroom
  }, [weeklyData]);

  const maxExerciseWeight = useMemo(() => {
    const max = Math.max(
      ...exerciseWeeklyProgression.map((p) => Math.max(p.maxWeight, p.estimated1RM)),
      50
    );
    return Math.ceil(max * 1.2);
  }, [exerciseWeeklyProgression]);

  // Selected exercise metadata
  const currentExerciseObj = exercises.find((e) => e.id === selectedExerciseId);
  const currentExercisePR = personalRecords[selectedExerciseId];

  // Muscle group colors and labels in Spanish
  const muscleGroupInfo: Record<MuscleGroup, { label: string; color: string }> = {
    pecho: { label: 'Pecho', color: '#14b8a6' }, // teal
    espalda: { label: 'Espalda', color: '#38bdf8' }, // sky
    piernas: { label: 'Piernas', color: '#10b981' }, // emerald
    hombros: { label: 'Hombros', color: '#a855f7' }, // purple
    brazos: { label: 'Brazos', color: '#ec4899' }, // pink
    core: { label: 'Core / Abdomen', color: '#6366f1' }, // indigo
  };

  // Creatine weekly adherence aligned with weeklyData
  const creatineWeeklyData = useMemo(() => {
    return weeklyData.map((w) => {
      const daysTaken = creatineLogs.filter(
        (l) => l.date >= w.startDate && l.date <= w.endDate
      ).length;
      return {
        weekKey: w.weekKey,
        weekLabel: w.weekLabel,
        daysTaken,
        percent: Math.min(100, Math.round((daysTaken / 7) * 100)),
      };
    });
  }, [weeklyData, creatineLogs]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 pb-32">
      {/* Top Banner and Time Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Análisis de Progreso Semanal
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Monitorea el tonelaje total, sobrecarga progresiva y distribución muscular semana a semana.
          </p>
        </div>

        {/* Range filter buttons */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-semibold">
          {[4, 8, 12].map((weeks) => (
            <button
              key={weeks}
              onClick={() => setSelectedRangeWeeks(weeks)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedRangeWeeks === weeks
                  ? 'bg-teal-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {weeks} Semanas
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {/* KPI 1: Volumen Semanal Actual */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Volumen Semanal</span>
            <TrendingUp className="h-4 w-4 text-teal-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            {currentWeek ? Math.round(currentWeek.totalVolume).toLocaleString('es-ES') : 0}
            <span className="text-xs text-slate-400 font-sans ml-1">{settings.weightUnit}</span>
          </div>
          <div className="mt-1 text-[11px] flex items-center gap-1 font-medium">
            {volumeDeltaPercent !== null ? (
              volumeDeltaPercent >= 0 ? (
                <span className="text-emerald-400 flex items-center">
                  <ArrowUpRight className="h-3 w-3" /> +{volumeDeltaPercent}% vs sem. ant.
                </span>
              ) : (
                <span className="text-red-400 flex items-center">
                  <ArrowDownRight className="h-3 w-3" /> {volumeDeltaPercent}% vs sem. ant.
                </span>
              )
            ) : (
              <span className="text-slate-500">Semana base</span>
            )}
          </div>
        </div>

        {/* KPI 2: Series Efectivas */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Series Totales</span>
            <BarChart3 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            {currentWeek ? currentWeek.totalSets : 0}
            <span className="text-xs text-slate-400 font-sans ml-1">series</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {currentWeek ? currentWeek.totalReps : 0} repeticiones acumuladas
          </div>
        </div>

        {/* KPI 3: Frecuencia Semanal */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Días Entrenados</span>
            <Calendar className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            {currentWeek ? currentWeek.workoutCount : 0}
            <span className="text-xs text-slate-400 font-sans ml-1">sesiones</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {currentWeek && currentWeek.workoutCount >= 3 ? (
              <span className="text-emerald-400">Excelente consistencia</span>
            ) : (
              <span className="text-teal-400">Objetivo sugerido: 3-5 días</span>
            )}
          </div>
        </div>

        {/* KPI 4: Récords Personales */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Récords Rotos</span>
            <Trophy className="h-4 w-4 text-teal-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            {Object.keys(personalRecords).length}
            <span className="text-xs text-slate-400 font-sans ml-1">PRs</span>
          </div>
          <div className="mt-1 text-[11px] text-teal-400">
            {Object.keys(personalRecords).length > 0 ? 'Fuerza en ascenso' : 'Registra tus marcas'}
          </div>
        </div>
      </div>

      {/* Section 1: Gráfico de Tonelaje Semanal (Bar Chart) */}
      <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-teal-400" />
              <span>Tonelaje Total Levantado por Semana</span>
            </h2>
            <p className="text-xs text-slate-400">
              Suma del volumen (Peso × Reps) de todas las series completadas. La tendencia ascendente demuestra sobrecarga progresiva.
            </p>
          </div>

          {hoveredWeekIndex !== null && weeklyData[hoveredWeekIndex] && (
            <div className="text-xs font-mono bg-slate-800/90 border border-slate-700 px-3 py-1 rounded-lg text-slate-200">
              <span className="text-teal-400 font-bold">
                {weeklyData[hoveredWeekIndex].weekLabel}
              </span>
              : {Math.round(weeklyData[hoveredWeekIndex].totalVolume).toLocaleString('es-ES')}{' '}
              {settings.weightUnit} ({weeklyData[hoveredWeekIndex].totalSets} series,{' '}
              {weeklyData[hoveredWeekIndex].workoutCount} entrenamientos)
            </div>
          )}
        </div>

        {/* SVG Bar Chart */}
        <div className="h-64 w-full relative">
          <svg className="w-full h-full" viewBox="0 0 800 240" preserveAspectRatio="none">
            {/* Grid background lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
              const y = 200 - pct * 180;
              const val = Math.round(maxWeeklyVolume * pct);
              return (
                <g key={i}>
                  <line
                    x1="40"
                    y1={y}
                    x2="780"
                    y2={y}
                    stroke="#1e293b"
                    strokeDasharray={i === 0 ? 'none' : '4 4'}
                    strokeWidth="1"
                  />
                  <text
                    x="35"
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748b"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {val > 0 ? `${Math.round(val / 1000)}k` : '0'}
                  </text>
                </g>
              );
            })}

            {/* Bars */}
            {weeklyData.map((week, idx) => {
              const count = weeklyData.length;
              const slotWidth = 720 / count;
              const barWidth = Math.min(48, Math.max(22, slotWidth * 0.58));
              const x = 55 + idx * slotWidth + (slotWidth - barWidth) / 2;
              const height = (week.totalVolume / maxWeeklyVolume) * 180;
              const y = 200 - height;
              const isHovered = hoveredWeekIndex === idx;
              const isLatest = idx === weeklyData.length - 1;

              return (
                <g
                  key={week.weekKey}
                  onMouseEnter={() => setHoveredWeekIndex(idx)}
                  onMouseLeave={() => setHoveredWeekIndex(null)}
                  className="cursor-pointer transition-all"
                >
                  {/* Subtle bar background slot */}
                  <rect
                    x={x - 2}
                    y="20"
                    width={barWidth + 4}
                    height="180"
                    fill="transparent"
                  />

                  {/* The bar */}
                  <rect
                    x={x}
                    y={Math.min(y, 198)}
                    width={barWidth}
                    height={Math.max(2, height)}
                    rx="4"
                    fill={isHovered ? '#2dd4bf' : isLatest ? '#14b8a6' : '#334155'}
                    className="transition-all duration-200"
                  />

                  {/* Value on top of bar */}
                  {week.totalVolume > 0 && (
                    <text
                      x={x + barWidth / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fill={isHovered || isLatest ? '#99f6e4' : '#94a3b8'}
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {Math.round(week.totalVolume).toLocaleString('es-ES')}
                    </text>
                  )}

                  {/* Week label below */}
                  <text
                    x={x + barWidth / 2}
                    y="222"
                    textAnchor="middle"
                    fill={isHovered ? '#14b8a6' : '#64748b'}
                    fontSize="9"
                    fontFamily="sans-serif"
                    fontWeight={isLatest ? 'bold' : 'normal'}
                  >
                    {week.weekLabel.split('-')[0].trim()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Section 2: Progresión de Fuerza por Ejercicio (Line Chart 1RM y Peso Máximo) */}
      <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-teal-400" />
              <span>Progresión de Fuerza por Ejercicio</span>
            </h2>
            <p className="text-xs text-slate-400">
              Evolución semana a semana del Peso Máximo levantado y 1RM Estimado (Fórmula Epley).
            </p>
          </div>

          {/* Exercise Selector */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400 font-medium">Ejercicio:</label>
            <select
              value={selectedExerciseId}
              onChange={(e) => setSelectedExerciseId(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-teal-500 max-w-[240px]"
            >
              {exercises.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} ({ex.muscleGroup})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* PR summary for selected exercise */}
        <div className="flex flex-wrap items-center gap-4 bg-slate-950/60 border border-slate-800/80 p-3 rounded-xl mb-4 text-xs">
          <div className="text-slate-300 font-semibold">{currentExerciseObj?.name}</div>
          <span className="text-slate-600">·</span>
          <div className="text-slate-400">
            Récord Peso:{' '}
            <span className="font-mono font-bold text-teal-400">
              {currentExercisePR?.maxWeight || 0} {settings.weightUnit}
            </span>
          </div>
          <span className="text-slate-600">·</span>
          <div className="text-slate-400">
            Récord 1RM Est:{' '}
            <span className="font-mono font-bold text-emerald-400">
              {currentExercisePR?.maxEstimated1RM || 0} {settings.weightUnit}
            </span>
          </div>
          <span className="text-slate-600">·</span>
          <div className="flex items-center gap-3 text-slate-400 ml-auto">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-400" />
              <span>Peso Máx</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span>1RM Estimado</span>
            </div>
          </div>
        </div>

        {/* SVG Line Chart */}
        <div className="h-64 w-full relative">
          <svg className="w-full h-full" viewBox="0 0 800 240" preserveAspectRatio="none">
            {/* Horizontal Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
              const y = 200 - pct * 180;
              const val = Math.round(maxExerciseWeight * pct);
              return (
                <g key={i}>
                  <line
                    x1="40"
                    y1={y}
                    x2="780"
                    y2={y}
                    stroke="#1e293b"
                    strokeDasharray={i === 0 ? 'none' : '4 4'}
                    strokeWidth="1"
                  />
                  <text
                    x="35"
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748b"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Compute SVG path points */}
            {(() => {
              const ptsWeight: { x: number; y: number; val: number; label: string }[] = [];
              const pts1RM: { x: number; y: number; val: number; label: string }[] = [];

              const count = exerciseWeeklyProgression.length;
              const stepX = 720 / Math.max(1, count - 1);

              exerciseWeeklyProgression.forEach((p, idx) => {
                const x = 50 + idx * stepX;
                const yWeight = 200 - (p.maxWeight / maxExerciseWeight) * 180;
                const y1RM = 200 - (p.estimated1RM / maxExerciseWeight) * 180;

                ptsWeight.push({ x, y: yWeight, val: p.maxWeight, label: p.weekLabel });
                pts1RM.push({ x, y: y1RM, val: p.estimated1RM, label: p.weekLabel });
              });

              const makePath = (pts: { x: number; y: number }[]) => {
                if (pts.length === 0) return '';
                return pts.reduce((acc, curr, i) => (i === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`), '');
              };

              return (
                <g>
                  {/* Estimated 1RM Line (Emerald) */}
                  <path
                    d={makePath(pts1RM)}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Max Weight Line (Teal) */}
                  <path
                    d={makePath(ptsWeight)}
                    fill="none"
                    stroke="#14b8a6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Points for Estimated 1RM */}
                  {pts1RM.map((pt, idx) => (
                    <circle
                      key={`1rm-${idx}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredPointIndex === idx ? '6' : '3.5'}
                      fill="#10b981"
                      stroke="#0f172a"
                      strokeWidth="2"
                    />
                  ))}

                  {/* Points for Max Weight */}
                  {ptsWeight.map((pt, idx) => (
                    <g
                      key={`wt-${idx}`}
                      onMouseEnter={() => setHoveredPointIndex(idx)}
                      onMouseLeave={() => setHoveredPointIndex(null)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredPointIndex === idx ? '6' : '4'}
                        fill="#14b8a6"
                        stroke="#0f172a"
                        strokeWidth="2"
                      />

                      {/* Tooltip text when hovered or on nodes */}
                      {(hoveredPointIndex === idx || pt.val > 0) && (
                        <text
                          x={pt.x}
                          y={pt.y - 8}
                          textAnchor="middle"
                          fill="#ccfbf1"
                          fontSize="9"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          {pt.val > 0 ? `${pt.val}` : ''}
                        </text>
                      )}

                      {/* Week label below */}
                      <text
                        x={pt.x}
                        y="222"
                        textAnchor="middle"
                        fill={hoveredPointIndex === idx ? '#2dd4bf' : '#64748b'}
                        fontSize="9"
                      >
                        {pt.label.split('-')[0].trim()}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })()}
          </svg>
        </div>
      </div>

      {/* Section 3: Distribución Semanal por Grupo Muscular & Balance */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Muscle Distribution Bars */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Target className="h-5 w-5 text-emerald-400" />
            <span>Balance Muscular Semanal</span>
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Series efectivas por grupo muscular en la semana actual para evitar desbalances posturales.
          </p>

          <div className="mt-5 space-y-4">
            {(['pecho', 'espalda', 'piernas', 'hombros', 'brazos', 'core'] as MuscleGroup[]).map((mg) => {
              const info = muscleGroupInfo[mg];
              const dist = currentWeek ? currentWeek.muscleGroupDistribution[mg] : { sets: 0, volume: 0 };
              const totalSets = currentWeek ? Math.max(1, currentWeek.totalSets) : 1;
              const percent = Math.round((dist.sets / totalSets) * 100);

              return (
                <div key={mg} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{info.label}</span>
                    <div className="flex items-center gap-2 font-mono text-slate-400">
                      <span className="text-white font-bold">{dist.sets} series</span>
                      <span>·</span>
                      <span>{Math.round(dist.volume).toLocaleString('es-ES')} {settings.weightUnit}</span>
                      <span>·</span>
                      <span className="text-teal-400 font-bold">{percent}%</span>
                    </div>
                  </div>

                  <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: info.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Consistencia y Récords Recientes */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Award className="h-5 w-5 text-teal-400" />
              <span>Trofeos y Récords Personales (PRs)</span>
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Las mayores marcas alcanzadas en cada ejercicio en todo tu historial.
            </p>

            <div className="mt-4 space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {Object.keys(personalRecords).length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  Aún no has registrado sesiones. ¡Completa tu primer entrenamiento para registrar tus PRs!
                </div>
              ) : (
                Object.values(personalRecords)
                  .filter((pr) => pr.maxWeight > 0)
                  .sort((a, b) => b.maxWeight - a.maxWeight)
                  .map((pr) => (
                    <div
                      key={pr.exerciseId}
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-950/60"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/10 border border-teal-500/30 text-teal-400">
                          <Trophy className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{pr.exerciseName}</div>
                          <div className="text-[11px] text-slate-400">
                            Logrado el {pr.maxWeightDate}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-mono text-sm font-bold text-teal-400">
                          {pr.maxWeight} {settings.weightUnit}
                          {pr.maxWeightReps > 1 && (
                            <span className="text-[11px] text-slate-400 ml-1">× {pr.maxWeightReps} reps</span>
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-emerald-400">
                          1RM Est: {pr.maxEstimated1RM} {settings.weightUnit}
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Sobrecarga Progresiva activa
            </span>
            <span className="font-mono text-slate-500">
              {workouts.length} entrenamientos analizados
            </span>
          </div>
        </div>
      </div>

      {/* Section 4: Constancia Semanal de Creatina */}
      <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Droplets className="h-5 w-5 text-teal-400" />
              <span>Cumplimiento Semanal de Creatina</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Días registrados con toma de creatina por semana (meta ideal: 7/7 días).
            </p>
          </div>
          <div className="text-xs font-mono text-teal-400 font-bold">
            {creatineWeeklyData[creatineWeeklyData.length - 1]?.daysTaken ?? 0}/7 días esta semana
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {creatineWeeklyData.slice(-8).map((item, idx, arr) => {
            const isCurrent = idx === arr.length - 1;
            return (
              <div
                key={item.weekKey}
                className={`rounded-xl border p-3 ${
                  isCurrent
                    ? 'border-teal-500/40 bg-teal-500/10'
                    : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <div className="text-[10px] text-slate-400 truncate">
                  {item.weekLabel.split('-')[0].trim()}
                </div>
                <div className="mt-1 font-mono text-base font-bold text-white tabular-nums">
                  {item.daysTaken}
                  <span className="text-xs text-slate-500">/7</span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-500 transition-all duration-300"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
