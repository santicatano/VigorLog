import { MuscleGroup, PersonalRecord, WorkoutExercise, WorkoutSession, WorkoutSet } from '../types/workout';

/**
 * Calculates estimated One-Rep Max (1RM) using Epley & Brzycki formulas.
 * Epley formula: Weight * (1 + Reps / 30)
 */
export function calculateEstimated1RM(weight: number, reps: number): number {
  if (reps <= 0 || weight <= 0) return 0;
  if (reps === 1) return weight;
  if (reps > 30) return weight * 1.5; // reasonable cap for extreme high reps
  const epley = weight * (1 + reps / 30);
  return Math.round(epley * 10) / 10;
}

/**
 * Calculates total volume for a set (Weight * Reps)
 */
export function calculateSetVolume(set: WorkoutSet): number {
  if (!set.completed) return 0;
  return Math.round((set.weight || 0) * (set.reps || 0) * 10) / 10;
}

/**
 * Calculates total volume for an exercise session
 */
export function calculateExerciseVolume(exercise: WorkoutExercise): number {
  return exercise.sets.reduce((acc, set) => acc + calculateSetVolume(set), 0);
}

/**
 * Calculates total volume for a workout session
 */
export function calculateSessionVolume(session: WorkoutSession): number {
  return session.exercises.reduce((acc, ex) => acc + calculateExerciseVolume(ex), 0);
}

/**
 * Count total completed sets in a session
 */
export function countSessionCompletedSets(session: WorkoutSession): number {
  return session.exercises.reduce((acc, ex) => {
    return acc + ex.sets.filter((s) => s.completed).length;
  }, 0);
}

/**
 * Format date nicely in Spanish (e.g., "Lun 28 Sep" or "28 de Septiembre")
 */
export function formatDateSpanish(dateString: string): string {
  try {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    }
  } catch {
    // fallback
  }
  return dateString;
}

/**
 * Get start and end of week (Monday to Sunday) for a given date
 */
export function getWeekBounds(d: Date): { monday: Date; sunday: Date; weekLabel: string; weekKey: string } {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = date.getDay(); // 0 is Sun, 1 is Mon...
  const diff = (day === 0 ? -6 : 1) - day; // diff to Monday
  
  const monday = new Date(date);
  monday.setDate(date.getDate() + diff);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const mMonth = monday.toLocaleDateString('es-ES', { month: 'short' });
  const sMonth = sunday.toLocaleDateString('es-ES', { month: 'short' });
  const weekLabel = `${monday.getDate()} ${mMonth} - ${sunday.getDate()} ${sMonth}`;
  const weekKey = `${monday.getFullYear()}-W${getWeekNumber(monday)}`;

  return { monday, sunday, weekLabel, weekKey };
}

function getWeekNumber(d: Date): number {
  const target = new Date(d.valueOf());
  const dayNr = (d.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNr + 3);
  const firstThursday = target.valueOf();
  target.setMonth(0, 1);
  if (target.getDay() !== 4) {
    target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7));
  }
  return 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
}

export interface WeekAnalyticsData {
  weekKey: string;
  weekLabel: string;
  startDate: string;
  endDate: string;
  totalVolume: number;
  totalSets: number;
  totalReps: number;
  workoutCount: number;
  workouts: WorkoutSession[];
  muscleGroupDistribution: Record<MuscleGroup, { sets: number; volume: number }>;
  exerciseStats: Record<string, { exerciseName: string; muscleGroup: MuscleGroup; maxWeight: number; estimated1RM: number; totalVolume: number; setsCount: number }>;
}

/**
 * Groups workouts into chronological weeks
 */
export function groupWorkoutsByWeek(workouts: WorkoutSession[], numberOfWeeks = 8): WeekAnalyticsData[] {
  // Sort workouts oldest to newest for chronological calculations
  const sorted = [...workouts].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Determine current week reference
  const now = new Date();
  const weekMap = new Map<string, WeekAnalyticsData>();

  // Initialize the last N weeks so there are no empty gaps in charts
  for (let i = numberOfWeeks - 1; i >= 0; i--) {
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() - i * 7);
    const { monday, sunday, weekLabel, weekKey } = getWeekBounds(targetDate);

    if (!weekMap.has(weekKey)) {
      weekMap.set(weekKey, {
        weekKey,
        weekLabel,
        startDate: monday.toISOString().split('T')[0],
        endDate: sunday.toISOString().split('T')[0],
        totalVolume: 0,
        totalSets: 0,
        totalReps: 0,
        workoutCount: 0,
        workouts: [],
        muscleGroupDistribution: {
          pecho: { sets: 0, volume: 0 },
          espalda: { sets: 0, volume: 0 },
          piernas: { sets: 0, volume: 0 },
          hombros: { sets: 0, volume: 0 },
          brazos: { sets: 0, volume: 0 },
          core: { sets: 0, volume: 0 },
        },
        exerciseStats: {},
      });
    }
  }

  // Populate workouts into weeks
  for (const session of sorted) {
    const sessionDateParts = session.date.split('-');
    if (sessionDateParts.length !== 3) continue;
    const sessionDate = new Date(
      parseInt(sessionDateParts[0]),
      parseInt(sessionDateParts[1]) - 1,
      parseInt(sessionDateParts[2])
    );
    const { monday, sunday, weekLabel, weekKey } = getWeekBounds(sessionDate);

    let weekData = weekMap.get(weekKey);
    if (!weekData) {
      weekData = {
        weekKey,
        weekLabel,
        startDate: monday.toISOString().split('T')[0],
        endDate: sunday.toISOString().split('T')[0],
        totalVolume: 0,
        totalSets: 0,
        totalReps: 0,
        workoutCount: 0,
        workouts: [],
        muscleGroupDistribution: {
          pecho: { sets: 0, volume: 0 },
          espalda: { sets: 0, volume: 0 },
          piernas: { sets: 0, volume: 0 },
          hombros: { sets: 0, volume: 0 },
          brazos: { sets: 0, volume: 0 },
          core: { sets: 0, volume: 0 },
        },
        exerciseStats: {},
      };
      weekMap.set(weekKey, weekData);
    }

    weekData.workouts.push(session);
    weekData.workoutCount += 1;

    for (const ex of session.exercises) {
      const mg = ex.muscleGroup;
      if (!weekData.muscleGroupDistribution[mg]) {
        weekData.muscleGroupDistribution[mg] = { sets: 0, volume: 0 };
      }

      if (!weekData.exerciseStats[ex.exerciseId]) {
        weekData.exerciseStats[ex.exerciseId] = {
          exerciseName: ex.exerciseName,
          muscleGroup: ex.muscleGroup,
          maxWeight: 0,
          estimated1RM: 0,
          totalVolume: 0,
          setsCount: 0,
        };
      }

      for (const set of ex.sets) {
        if (!set.completed) continue;
        const vol = calculateSetVolume(set);
        const est1RM = calculateEstimated1RM(set.weight, set.reps);

        weekData.totalVolume += vol;
        weekData.totalSets += 1;
        weekData.totalReps += set.reps || 0;

        weekData.muscleGroupDistribution[mg].sets += 1;
        weekData.muscleGroupDistribution[mg].volume += vol;

        const exStat = weekData.exerciseStats[ex.exerciseId];
        exStat.totalVolume += vol;
        exStat.setsCount += 1;
        if (set.weight > exStat.maxWeight) {
          exStat.maxWeight = set.weight;
        }
        if (est1RM > exStat.estimated1RM) {
          exStat.estimated1RM = est1RM;
        }
      }
    }
  }

  // Convert map to sorted array by start date
  const result = Array.from(weekMap.values()).sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  return result.slice(-numberOfWeeks);
}

/**
 * Calculates all historical Personal Records (PRs)
 */
export function calculatePersonalRecords(workouts: WorkoutSession[]): Record<string, PersonalRecord> {
  const prs: Record<string, PersonalRecord> = {};

  // Sort chronological
  const sorted = [...workouts].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  for (const session of sorted) {
    for (const ex of session.exercises) {
      if (!prs[ex.exerciseId]) {
        prs[ex.exerciseId] = {
          exerciseId: ex.exerciseId,
          exerciseName: ex.exerciseName,
          muscleGroup: ex.muscleGroup,
          maxWeight: 0,
          maxWeightReps: 0,
          maxWeightDate: session.date,
          maxEstimated1RM: 0,
          max1RMDate: session.date,
        };
      }

      const pr = prs[ex.exerciseId];
      for (const set of ex.sets) {
        if (!set.completed) continue;
        const est1RM = calculateEstimated1RM(set.weight, set.reps);

        if (set.weight > pr.maxWeight) {
          pr.maxWeight = set.weight;
          pr.maxWeightReps = set.reps;
          pr.maxWeightDate = session.date;
        }

        if (est1RM > pr.maxEstimated1RM) {
          pr.maxEstimated1RM = est1RM;
          pr.max1RMDate = session.date;
        }
      }
    }
  }

  return prs;
}

/**
 * Checks if a specific set is an all-time PR for weight or 1RM
 */
export function checkIsSetPR(
  exerciseId: string,
  weight: number,
  reps: number,
  allPrs: Record<string, PersonalRecord>
): boolean {
  if (weight <= 0 || reps <= 0) return false;
  const currentPr = allPrs[exerciseId];
  if (!currentPr || currentPr.maxWeight === 0) return true;
  const est1RM = calculateEstimated1RM(weight, reps);
  return weight > currentPr.maxWeight || est1RM > currentPr.maxEstimated1RM;
}
