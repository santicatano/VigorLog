export type MuscleGroup = 'pecho' | 'espalda' | 'piernas' | 'hombros' | 'brazos' | 'core';

export type Equipment = 'barra' | 'mancuerna' | 'polea' | 'maquina' | 'peso_corporal';

export type SetType = 'normal' | 'warmup' | 'failure' | 'dropset';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  defaultRestSeconds: number;
  isCustom?: boolean;
}

export interface WorkoutSet {
  id: string;
  setNumber: number;
  setType: SetType;
  weight: number; // in current user units or kg
  reps: number;
  rpe?: number; // 6 to 10
  completed: boolean;
  isPersonalRecord?: boolean;
  notes?: string;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  sets: WorkoutSet[];
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime?: string; // HH:mm
  durationMinutes?: number;
  title: string;
  routineTag?: string; // e.g. "Push", "Pull", "Legs", "Full Body"
  exercises: WorkoutExercise[];
  notes?: string;
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  maxWeight: number;
  maxWeightReps: number;
  maxWeightDate: string;
  maxEstimated1RM: number;
  max1RMDate: string;
}

export interface RoutineTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  exercises: {
    exerciseId: string;
    exerciseName: string;
    muscleGroup: MuscleGroup;
    targetSets: number;
    targetReps: string;
    suggestedWeight?: number;
  }[];
}

export interface CreatineLog {
  id: string; // YYYY-MM-DD
  date: string; // YYYY-MM-DD
  grams: number;
  takenAt: string; // HH:mm
  notes?: string;
}

export interface UserSettings {
  weightUnit: 'kg' | 'lb';
  defaultRestSeconds: number;
  soundEnabled: boolean;
  dailyCreatineGrams: number;
}
