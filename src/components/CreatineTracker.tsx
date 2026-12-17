import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Flame,
  Calendar,
  ArrowRight,
  Trash2,
  Plus,
  Minus,
} from 'lucide-react';
import { useWorkout } from '../context/WorkoutContext';
import { CreatineLog } from '../types/workout';
import { getLocalDateString } from '../utils/firestoreSanitize';
import { formatDateSpanish, getWeekBounds } from '../utils/workoutCalculations';

function computeCreatineMetrics(logs: CreatineLog[]) {
  const dateSet = new Set(logs.map((l) => l.date));
  const today = new Date();
  const todayStr = getLocalDateString(today);

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);

  // Current streak (counts consecutive days up to today, or up to yesterday if today not yet logged)
  let currentStreak = 0;
  let cursor = new Date(today);
  if (!dateSet.has(todayStr)) {
    if (dateSet.has(yesterdayStr)) {
      cursor = new Date(yesterday);
    } else {
      cursor = new Date(0); // streak is 0
    }
  }
  if (cursor.getTime() > 0) {
    while (dateSet.has(getLocalDateString(cursor))) {
      currentStreak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  // This week (Monday to Sunday)
  const { monday, sunday } = getWeekBounds(today);
  const mondayStr = getLocalDateString(monday);
  const sundayStr = getLocalDateString(sunday);
  const thisWeekCount = logs.filter((l) => l.date >= mondayStr && l.date <= sundayStr).length;

  // Last 30 days
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 29);
  const thirtyStartStr = getLocalDateString(thirtyDaysAgo);
  const last30Logs = logs.filter((l) => l.date >= thirtyStartStr && l.date <= todayStr);
  const last30Count = last30Logs.length;
  const last30Percent = Math.round((last30Count / 30) * 100);
  const last30Grams = Math.round(last30Logs.reduce((sum, l) => sum + (l.grams || 0), 0) * 10) / 10;

  return {
    todayStr,
    takenToday: logs.find((l) => l.date === todayStr) || null,
    currentStreak,
    thisWeekCount,
    last30Count,
    last30Percent,
    last30Grams,
  };
}

/**
 * Compact daily check-in card for the main WorkoutLogger screen
 */
export const CreatineQuickCard: React.FC<{ onOpenFullTracker: () => void }> = ({
  onOpenFullTracker,
}) => {
  const { creatineLogs, settings, logCreatine, removeCreatineLog } = useWorkout();
  const metrics = useMemo(() => computeCreatineMetrics(creatineLogs), [creatineLogs]);
  const defaultGrams = settings.dailyCreatineGrams || 5;

  const handleToggleToday = () => {
    if (metrics.takenToday) {
      removeCreatineLog(metrics.todayStr);
    } else {
      logCreatine(metrics.todayStr, defaultGrams);
    }
  };

  return (
    <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            metrics.takenToday
              ? 'border-teal-500/50 bg-teal-500/15 text-teal-300'
              : 'border-slate-700 bg-slate-800/80 text-slate-400'
          }`}
        >
          <Droplets className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-bold text-white">Creatina diaria</h2>
            <span className="text-xs font-mono text-slate-400">
              {metrics.takenToday
                ? `${metrics.takenToday.grams}g · ${metrics.takenToday.takenAt}`
                : `Meta: ${defaultGrams}g`}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono tabular-nums text-teal-400 font-semibold">
              Racha: {metrics.currentStreak} {metrics.currentStreak === 1 ? 'día' : 'días'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Esta semana: {metrics.thisWeekCount}/7
            </span>
            <span aria-hidden="true">·</span>
            <button
              onClick={onOpenFullTracker}
              className="inline-flex items-center gap-1 text-teal-400 hover:text-teal-300 font-medium cursor-pointer"
            >
              <span>Calendario</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      <button
        onClick={handleToggleToday}
        className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
          metrics.takenToday
            ? 'border border-teal-500/40 bg-teal-500/15 text-teal-300 hover:bg-teal-500/25'
            : 'bg-teal-500 text-slate-950 hover:bg-teal-400 shadow-md shadow-teal-500/20'
        }`}
      >
        <Check className="h-4 w-4 stroke-[2.5]" />
        <span>
          {metrics.takenToday
            ? 'Porción registrada hoy'
            : `Marcar toma (${defaultGrams}g)`}
        </span>
      </button>
    </div>
  );
};

/**
 * Full Creatine Tracker & Monthly Calendar View
 */
export const CreatineTrackerView: React.FC = () => {
  const { creatineLogs, settings, logCreatine, removeCreatineLog, setDailyCreatineGrams } =
    useWorkout();

  const metrics = useMemo(() => computeCreatineMetrics(creatineLogs), [creatineLogs]);
  const [selectedDate, setSelectedDate] = useState<string>(metrics.todayStr);
  const [doseInput, setDoseInput] = useState<number>(settings.dailyCreatineGrams || 5);
  const [noteInput, setNoteInput] = useState<string>('');
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const logsByDate = useMemo(() => {
    const map = new Map<string, CreatineLog>();
    for (const log of creatineLogs) {
      map.set(log.date, log);
    }
    return map;
  }, [creatineLogs]);

  const selectedLog = logsByDate.get(selectedDate) || null;
  const isSelectedToday = selectedDate === metrics.todayStr;

  const handleSelectCalendarDay = (dateStr: string) => {
    setSelectedDate(dateStr);
    const existing = logsByDate.get(dateStr);
    if (existing) {
      setDoseInput(existing.grams);
      setNoteInput(existing.notes || '');
    } else {
      setDoseInput(settings.dailyCreatineGrams || 5);
      setNoteInput('');
    }
  };

  const handleSaveDose = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    logCreatine(selectedDate, doseInput, noteInput);
  };

  const handleQuickToggleDay = (dateStr: string) => {
    if (logsByDate.has(dateStr)) {
      removeCreatineLog(dateStr);
    } else {
      logCreatine(dateStr, settings.dailyCreatineGrams || 5);
    }
  };

  // Build calendar cells for calendarMonth (Monday-first grid)
  const calendarData = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = lastDay.getDate();

    const cells: Array<{ dateStr: string; dayNum: number; isFuture: boolean } | null> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      const dateStr = getLocalDateString(d);
      cells.push({
        dateStr,
        dayNum: day,
        isFuture: dateStr > metrics.todayStr,
      });
    }

    const monthLabel = calendarMonth.toLocaleDateString('es-ES', {
      month: 'long',
      year: 'numeric',
    });

    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    const takenInMonth = creatineLogs.filter((l) => l.date.startsWith(monthPrefix)).length;

    return { cells, monthLabel, takenInMonth, daysInMonth };
  }, [calendarMonth, creatineLogs, metrics.todayStr]);

  const shiftMonth = (delta: number) => {
    setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const canGoNextMonth = useMemo(() => {
    const now = new Date();
    return (
      calendarMonth.getFullYear() < now.getFullYear() ||
      (calendarMonth.getFullYear() === now.getFullYear() &&
        calendarMonth.getMonth() < now.getMonth())
    );
  }, [calendarMonth]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 pb-32">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Control de Creatina
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Registra tu porción diaria y mantén la constancia para saturar tus reservas musculares.
          </p>
        </div>

        {/* Default daily serving selector */}
        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs w-fit">
          <span className="text-slate-400">Porción habitual:</span>
          <div className="flex items-center gap-1">
            {[3, 5, 10].map((g) => (
              <button
                key={g}
                onClick={() => {
                  setDailyCreatineGrams(g);
                  if (!selectedLog) setDoseInput(g);
                }}
                className={`px-2.5 py-1 rounded-lg font-mono font-bold transition-colors cursor-pointer ${
                  settings.dailyCreatineGrams === g
                    ? 'bg-teal-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {g}g
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Racha Actual</span>
            <Flame className="h-4 w-4 text-teal-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            {metrics.currentStreak}
            <span className="text-xs text-slate-400 font-sans ml-1.5">
              {metrics.currentStreak === 1 ? 'día seguido' : 'días seguidos'}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {metrics.takenToday
              ? 'Racha activa hoy'
              : 'Marca tu toma de hoy para mantenerla'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Esta Semana</span>
            <Calendar className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            {metrics.thisWeekCount}
            <span className="text-xs text-slate-400 font-sans ml-1">/ 7 días</span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-teal-500 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.round((metrics.thisWeekCount / 7) * 100))}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Últimos 30 Días</span>
            <Droplets className="h-4 w-4 text-teal-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            {metrics.last30Percent}%
            <span className="text-xs text-slate-400 font-sans ml-1.5">
              ({metrics.last30Count}/30 días)
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400 font-mono tabular-nums">
            Total acumulado: {metrics.last30Grams} g
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace: Daily Check-In + Monthly Calendar */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Selected Day Intake Card */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-teal-400">
                {isSelectedToday ? 'Registro de hoy' : 'Registro seleccionado'}
              </span>
              <span className="text-xs font-mono text-slate-400">
                {formatDateSpanish(selectedDate)}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
                  selectedLog
                    ? 'border-teal-500/50 bg-teal-500/15 text-teal-300'
                    : 'border-slate-700 bg-slate-800 text-slate-400'
                }`}
              >
                {selectedLog ? (
                  <Check className="h-6 w-6 stroke-[2.5]" />
                ) : (
                  <Droplets className="h-6 w-6" />
                )}
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  {selectedLog ? 'Porción tomada' : 'Pendiente por registrar'}
                </h2>
                <p className="text-xs text-slate-400">
                  {selectedLog
                    ? `${selectedLog.grams} g registrados a las ${selectedLog.takenAt}`
                    : 'Ingresa los gramos y confirma tu toma diaria.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveDose} className="mt-6 space-y-4">
              {/* Grams Stepper */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Cantidad (gramos)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDoseInput((prev) => Math.max(1, Math.round((prev - 0.5) * 10) / 10))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-300 hover:border-teal-500 hover:text-white cursor-pointer"
                    aria-label="Restar 0.5 gramos"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="30"
                    value={doseInput}
                    onChange={(e) => setDoseInput(parseFloat(e.target.value) || 0)}
                    className="flex-1 h-10 rounded-xl border border-slate-700 bg-slate-950 text-center font-mono text-base font-bold text-white tabular-nums focus:outline-none focus:border-teal-500"
                  />
                  <button
                    type="button"
                    onClick={() => setDoseInput((prev) => Math.min(30, Math.round((prev + 0.5) * 10) / 10))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-300 hover:border-teal-500 hover:text-white cursor-pointer"
                    aria-label="Sumar 0.5 gramos"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Optional Note */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nota opcional
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Ej. Post-entreno con agua, desayuno..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-3 text-xs sm:text-sm font-bold text-slate-950 hover:bg-teal-400 shadow-md shadow-teal-500/20 transition-all cursor-pointer"
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                  <span>
                    {selectedLog ? 'Actualizar registro' : `Registrar ${doseInput}g de creatina`}
                  </span>
                </button>

                {selectedLog && (
                  <button
                    type="button"
                    onClick={() => removeCreatineLog(selectedDate)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                    title="Quitar registro de este día"
                    aria-label="Quitar registro de este día"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>
          </div>

          {!isSelectedToday && (
            <button
              onClick={() => handleSelectCalendarDay(metrics.todayStr)}
              className="mt-4 text-xs font-semibold text-teal-400 hover:text-teal-300 text-left cursor-pointer"
            >
              Volver al día de hoy ({formatDateSpanish(metrics.todayStr)})
            </button>
          )}
        </div>

        {/* Right: Interactive Monthly Adherence Calendar */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white capitalize">
                {calendarData.monthLabel}
              </h2>
              <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                {calendarData.takenInMonth} de {calendarData.daysInMonth} días registrados · Toca un día para ver o editar
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => shiftMonth(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-300 hover:text-white hover:border-slate-700 cursor-pointer"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => shiftMonth(1)}
                disabled={!canGoNextMonth}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-300 hover:text-white hover:border-slate-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-500 mb-2">
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarData.cells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-12 sm:h-13" />;
              }

              const log = logsByDate.get(cell.dateStr);
              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === metrics.todayStr;

              return (
                <button
                  key={cell.dateStr}
                  disabled={cell.isFuture}
                  onClick={() => handleSelectCalendarDay(cell.dateStr)}
                  onDoubleClick={() => {
                    if (!cell.isFuture) handleQuickToggleDay(cell.dateStr);
                  }}
                  className={`relative flex flex-col items-center justify-center h-12 sm:h-13 rounded-xl border text-xs font-mono transition-all ${
                    cell.isFuture
                      ? 'border-slate-900 bg-slate-950/30 text-slate-700 cursor-not-allowed'
                      : log
                        ? isSelected
                          ? 'border-teal-300 bg-teal-500 text-slate-950 font-bold shadow-md shadow-teal-500/20 cursor-pointer'
                          : 'border-teal-500/40 bg-teal-500/15 text-teal-200 hover:bg-teal-500/25 cursor-pointer'
                        : isSelected
                          ? 'border-teal-400 bg-slate-800 text-white font-bold cursor-pointer'
                          : 'border-slate-800/80 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-white cursor-pointer'
                  }`}
                  title={
                    log
                      ? `${cell.dateStr}: ${log.grams}g (${log.takenAt})`
                      : cell.isFuture
                        ? cell.dateStr
                        : `${cell.dateStr}: Sin registro`
                  }
                >
                  <span className="tabular-nums leading-none">{cell.dayNum}</span>
                  {log ? (
                    <span
                      className={`mt-1 text-[9px] font-bold leading-none ${
                        isSelected ? 'text-slate-950' : 'text-teal-400'
                      }`}
                    >
                      {log.grams}g
                    </span>
                  ) : isToday ? (
                    <span className="mt-1 h-1 w-1 rounded-full bg-teal-400" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-teal-500/40 border border-teal-400" />
                Tomada
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-slate-950 border border-slate-700" />
                Pendiente
              </span>
            </div>
            <span>Doble clic en un día para marcar/desmarcar rápido</span>
          </div>
        </div>
      </div>

      {/* Recent Logs List */}
      <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
        <h2 className="text-base font-bold text-white">Tomas Recientes</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Últimos registros guardados de tu suplementación.
        </p>

        {creatineLogs.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
            Aún no has registrado ninguna toma de creatina. Usa el botón de arriba para registrar la de hoy.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-800/70">
            {creatineLogs.slice(0, 10).map((log) => (
              <div
                key={log.date}
                className="flex items-center justify-between py-3 gap-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 border border-teal-500/30 text-teal-400">
                    <Check className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-white">
                      {formatDateSpanish(log.date)}
                      <span className="ml-2 font-mono text-teal-400 font-bold">{log.grams} g</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Clock className="h-3 w-3 text-slate-500" />
                        {log.takenAt}
                      </span>
                      {log.notes && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{log.notes}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => removeCreatineLog(log.date)}
                  className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                  title="Eliminar registro"
                  aria-label="Eliminar registro"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
